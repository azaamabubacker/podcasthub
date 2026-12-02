import { test, expect, type Page } from '@playwright/test';
import { inflateSync } from 'node:zlib';
import { inventory } from './helpers';

/**
 * Text sits over photography (spec §6, §9). For every set × photo, hide the text,
 * screenshot the area behind each text block, and check the text colour against the
 * 95th-percentile brightest background pixel there.
 */

function decodePng(buf: Buffer): { w: number; h: number; px: (x: number, y: number) => [number, number, number] } {
  let p = 8;
  let w = 0, h = 0, colorType = 0;
  const idat: Buffer[] = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('ascii', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      colorType = data[9];
      if (data[8] !== 8) throw new Error('only 8-bit PNG');
    } else if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : (() => { throw new Error(`colorType ${colorType}`); })();
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? out[y * stride + x - bpp] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0;
      let r = v;
      if (f === 1) r = v + a;
      else if (f === 2) r = v + b;
      else if (f === 3) r = v + ((a + b) >> 1);
      else if (f === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      out[y * stride + x] = r & 0xff;
    }
  }
  return { w, h, px: (x, y) => [out[y * stride + x * bpp], out[y * stride + x * bpp + 1], out[y * stride + x * bpp + 2]] };
}

const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

async function waitForHero(page: Page) {
  await page.waitForFunction(() => {
    const img = document.querySelector<HTMLImageElement>('.backdrop img.is-on');
    return !!img && img.complete && img.naturalWidth > 0 && document.querySelectorAll('.backdrop img').length === 1;
  }, undefined, { timeout: 30_000 }); // a slow CDN response fails this photo clearly instead of hanging the run
  await page.waitForTimeout(500); // cross-fade
}

async function measure(page: Page) {
  const blocks = await page.evaluate(() => {
    const panel = [...document.querySelectorAll('article[id^="set-"]')].find((a) => !a.closest('[hidden]'))!;
    return [...panel.querySelectorAll<HTMLElement>('p, h2, li')]
      .filter((e) => e.offsetParent !== null && e.innerText.trim() && !e.closest('a, button') && getComputedStyle(e).display !== 'none')
      .map((e) => {
        const r = e.getBoundingClientRect();
        const s = getComputedStyle(e);
        const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
        return { text: e.innerText.trim().slice(0, 30), color: s.color, large, x: r.x, y: r.y, w: r.width, h: r.height };
      });
  });
  await page.addStyleTag({ content: '.info, .media-controls, .strip, header { visibility: hidden !important }' });
  // Only the region containing text is needed; smaller captures keep 27 iterations fast.
  const right = Math.ceil(Math.max(...blocks.map((b) => b.x + b.w)));
  const vp = page.viewportSize()!;
  const shot = decodePng(await page.screenshot({ clip: { x: 0, y: 0, width: Math.min(vp.width, right + 2), height: vp.height }, animations: 'disabled' }));
  await page.addStyleTag({ content: '.info, .media-controls, .strip, header { visibility: visible !important }' });
  const results = [];
  for (const b of blocks) {
    const [r, g, bl] = b.color.match(/\d+/g)!.map(Number);
    const textL = lum([r, g, bl]);
    const ls: number[] = [];
    for (let y = Math.max(0, Math.floor(b.y)); y < Math.min(shot.h, b.y + b.h); y += 2)
      for (let x = Math.max(0, Math.floor(b.x)); x < Math.min(shot.w, b.x + b.w); x += 2) ls.push(lum(shot.px(x, y)));
    ls.sort((a, c) => a - c);
    const bg = ls[Math.floor(ls.length * 0.95)] ?? 0;
    results.push({ ...b, ratio: ratio(textL, bg), min: b.large ? 3 : 4.5 });
  }
  return results;
}

// Heavy (54 photo loads per viewport): run the two viewports one after the other.
test.describe.configure({ mode: 'serial' });

for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`text over photos meets WCAG AA at ${vp.width}x${vp.height} @contrast`, async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || !!isMobile, 'pixel sampling runs once in chromium-desktop');
    test.setTimeout(420_000);
    await page.setViewportSize(vp);
    const badImages: string[] = [];
    page.on('response', (r) => r.url().includes('/render/image/') && r.status() >= 400 && badImages.push(`${r.status()} ${r.url().split('/').pop()}`));
    page.on('requestfailed', (r) => r.url().includes('/render/image/') && badImages.push(`${r.failure()?.errorText} ${r.url().split('/').pop()}`));
    await page.goto('/studios');
    const failures: string[] = [];
    let worst = Infinity;
    for (const s of inventory.studios) {
      await page.getByRole('navigation', { name: 'All studio sets' }).getByRole('link', { name: new RegExp(`^${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ?,`) }).click();
      for (let ph = 1; ph <= 3; ph++) {
        await page.getByRole('button', { name: `Photo ${ph} of 3` }).click();
        await waitForHero(page).catch((e) => {
          throw new Error(`hero did not settle for ${s.name} photo ${ph}; image errors: ${JSON.stringify(badImages.slice(-5))}\n${e}`);
        });
        for (const r of await measure(page)) {
          worst = Math.min(worst, r.ratio);
          if (r.ratio < r.min) failures.push(`${s.name} photo ${ph}: "${r.text}" ${r.ratio.toFixed(2)} < ${r.min}`);
        }
      }
    }
    console.log(`worst contrast at ${vp.width}x${vp.height}: ${worst.toFixed(2)}`);
    expect(failures).toEqual([]);
  });
}
