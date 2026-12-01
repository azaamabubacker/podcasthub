// Phase 1 probe: capture setups API payload, idle media cost without interaction,
// per-studio screenshots via the page's own "Jump to" controls, reduced-motion behaviour.
// Usage: node probe.mjs
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const PAGE_URL = 'https://podcasthub.ae/studios';
const OUT = new globalThis.URL('./out/', import.meta.url).pathname;
const SHOTS = new globalThis.URL('../docs/phase-1/screenshots/', import.meta.url).pathname;

const browser = await chromium.launch();
const result = {};

for (const [name, opts] of Object.entries({
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
})) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const media = [];
  let setups = null;
  page.on('response', async (res) => {
    const u = res.url();
    if (u.includes('/rest/v1/setups')) { try { setups = { url: u, body: await res.json() }; } catch {} }
    if (res.request().resourceType() === 'media') {
      let b = 0; try { b = (await res.request().sizes()).responseBodySize; } catch {}
      media.push({ t: Date.now(), url: u.split('/').slice(-2).join('/'), bytes: b, range: res.request().headers()['range'] });
    }
  });
  const t0 = Date.now();
  await page.goto(PAGE_URL, { waitUntil: 'load' });
  await page.waitForTimeout(10000); // idle, no interaction
  const idle = media.map((m) => ({ ...m, t: m.t - t0 }));
  const idleBytes = idle.reduce((s, m) => s + m.bytes, 0);

  // Scroll container + video play state
  const state = await page.evaluate(() => {
    const scrollers = [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 10; });
    return {
      scrollers: scrollers.map((e) => ({ tag: e.tagName, cls: e.className.toString().slice(0, 120), snap: getComputedStyle(e).scrollSnapType, sh: e.scrollHeight, ch: e.clientHeight })),
      bodyOverflow: getComputedStyle(document.body).overflow,
      htmlOverflow: getComputedStyle(document.documentElement).overflow,
      videos: [...document.querySelectorAll('video')].map((v) => ({ paused: v.paused, readyState: v.readyState, buffered: v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0, duration: v.duration })),
    };
  });

  // Per-studio screenshots via "Jump to" buttons
  const jumps = await page.locator('button[aria-label^="Jump to"], button:has-text("Jump to")').all();
  const labels = [];
  for (let i = 0; i < jumps.length; i++) {
    const label = (await jumps[i].getAttribute('aria-label')) || (await jumps[i].innerText());
    labels.push(label);
    if (await jumps[i].isVisible()) {
      await jumps[i].click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${SHOTS}${name}-studio-${String(i + 1).padStart(2, '0')}.png` });
    }
  }
  if (!jumps.length || !(await jumps[0].isVisible())) {
    // fallback: keyboard / wheel paging on mobile
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, opts.viewport.height);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${SHOTS}${name}-studio-${String(i + 1).padStart(2, '0')}.png` });
    }
  }
  const afterBrowse = media.reduce((s, m) => s + m.bytes, 0);

  result[name] = { idleMediaBytes: idleBytes, idleMediaRequests: idle.length, idle, mediaBytesAfterBrowse: afterBrowse, state, jumpLabels: labels };
  if (setups) writeFileSync(`${OUT}setups-api.json`, JSON.stringify(setups, null, 2));
  console.log(name, 'idle media MB', (idleBytes / 1048576).toFixed(2), 'reqs', idle.length, '| after browse MB', (afterBrowse / 1048576).toFixed(2), '| setups', !!setups, '| jumps', labels.length, '| scrollers', JSON.stringify(state.scrollers));
  await ctx.close();
}

// Reduced motion: do videos still play?
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  let mediaBytes = 0;
  page.on('response', async (res) => { if (res.request().resourceType() === 'media') { try { mediaBytes += (await res.request().sizes()).responseBodySize; } catch {} } });
  await page.goto(PAGE_URL, { waitUntil: 'load' });
  await page.waitForTimeout(8000);
  const vids = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => !v.paused));
  result.reducedMotion = { playing: vids.filter(Boolean).length, total: vids.length, mediaBytes };
  console.log('reduced-motion playing', result.reducedMotion);
  await ctx.close();
}
writeFileSync(`${OUT}probe.json`, JSON.stringify(result, null, 2));
await browser.close();
