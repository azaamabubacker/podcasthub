// Phase 1 capture: screenshots, DOM extraction, network log, console errors, overflow, axe, focus.
// Usage: node capture.mjs
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const PAGE_URL = 'https://podcasthub.ae/studios';
const OUT = new URL('./out/', import.meta.url).pathname;
const SHOTS = new URL('../docs/phase-1/screenshots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  mobile: {
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  },
};

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 1000));
    window.scrollTo(0, 0);
  });
}

function extract() {
  const abs = (u) => { try { return new URL(u, location.href).href; } catch { return u; } };
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const bgUrls = [];
  for (const el of document.querySelectorAll('*')) {
    const bg = getComputedStyle(el).backgroundImage;
    if (bg && bg !== 'none') for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) bgUrls.push(abs(m[1]));
  }
  return {
    title: document.title,
    lang: document.documentElement.lang,
    meta: [...document.querySelectorAll('meta[name],meta[property]')].map((m) => ({ k: m.getAttribute('name') || m.getAttribute('property'), v: m.content })),
    canonical: document.querySelector('link[rel=canonical]')?.href ?? null,
    headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => ({ tag: h.tagName, text: h.innerText.trim().replace(/\s+/g, ' '), visible: vis(h) })),
    landmarks: [...document.querySelectorAll('header,nav,main,footer,aside,section,[role]')].map((e) => ({ tag: e.tagName, role: e.getAttribute('role'), label: e.getAttribute('aria-label'), id: e.id })).slice(0, 80),
    links: [...document.querySelectorAll('a')].map((a) => ({ text: (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' '), href: a.getAttribute('href') ? abs(a.getAttribute('href')) : null, target: a.target, visible: vis(a) })),
    buttons: [...document.querySelectorAll('button,[role=button]')].map((b) => ({ text: (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' '), visible: vis(b) })),
    images: [...document.querySelectorAll('img')].map((i) => ({ src: i.currentSrc || abs(i.getAttribute('src') || ''), srcset: i.getAttribute('srcset'), sizes: i.getAttribute('sizes'), alt: i.getAttribute('alt'), loading: i.loading, fetchpriority: i.getAttribute('fetchpriority'), natural: [i.naturalWidth, i.naturalHeight], rendered: [Math.round(i.getBoundingClientRect().width), Math.round(i.getBoundingClientRect().height)], widthAttr: i.getAttribute('width'), heightAttr: i.getAttribute('height'), complete: i.complete })),
    videos: [...document.querySelectorAll('video')].map((v) => ({ src: v.currentSrc || abs(v.getAttribute('src') || ''), sources: [...v.querySelectorAll('source')].map((s) => ({ src: abs(s.getAttribute('src') || ''), type: s.type })), poster: v.poster || null, autoplay: v.autoplay, muted: v.muted, loop: v.loop, playsinline: v.playsInline, preload: v.preload, controls: v.controls, ariaLabel: v.getAttribute('aria-label'), rendered: [Math.round(v.getBoundingClientRect().width), Math.round(v.getBoundingClientRect().height)], data: Object.assign({}, v.dataset) })),
    iframes: [...document.querySelectorAll('iframe')].map((f) => ({ src: f.src, title: f.title })),
    backgroundImages: [...new Set(bgUrls)],
    text: document.body.innerText,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    overflowers: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 15).map((e) => `${e.tagName}.${[...e.classList].slice(0, 3).join('.')} right=${Math.round(e.getBoundingClientRect().right)}`),
  };
}

async function focusWalk(page, n = 40) {
  const stops = [];
  await page.evaluate(() => window.scrollTo(0, 0));
  for (let i = 0; i < n; i++) {
    await page.keyboard.press('Tab');
    stops.push(await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return { tag: 'BODY' };
      const s = getComputedStyle(e);
      return { tag: e.tagName, text: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 60), href: e.getAttribute('href'), outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`, boxShadow: s.boxShadow, visible: e.getBoundingClientRect().width > 0 };
    }));
  }
  return stops;
}

const browser = await chromium.launch();
for (const [name, ctxOpts] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  const network = [];
  const consoleMsgs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) consoleMsgs.push({ type: m.type(), text: m.text() }); });
  page.on('pageerror', (e) => consoleMsgs.push({ type: 'pageerror', text: String(e) }));
  page.on('requestfailed', (r) => network.push({ url: r.url(), type: r.resourceType(), failed: r.failure()?.errorText }));
  page.on('response', async (res) => {
    const req = res.request();
    let bytes = null;
    try { bytes = (await req.sizes()).responseBodySize; } catch {}
    const h = res.headers();
    network.push({ url: res.url(), type: req.resourceType(), status: res.status(), bytes, contentType: h['content-type'], cacheControl: h['cache-control'], age: h['age'], cfCache: h['cf-cache-status'], vercelCache: h['x-vercel-cache'], server: h['server'], encoding: h['content-encoding'] });
  });

  const t0 = Date.now();
  await page.goto(PAGE_URL, { waitUntil: 'load', timeout: 90000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(2000);
  const initialRequests = network.length;
  await page.screenshot({ path: `${SHOTS}${name}-above-fold.png` });
  await autoScroll(page);
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}${name}-full.png`, fullPage: true });

  const dom = await page.evaluate(extract);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  const focus = await focusWalk(page);
  const timing = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0];
    const paints = Object.fromEntries(performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]));
    return { ttfb: Math.round(n.responseStart), domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), ...paints };
  });

  writeFileSync(`${OUT}dom-${name}.json`, JSON.stringify(dom, null, 2));
  writeFileSync(`${OUT}network-${name}.json`, JSON.stringify({ initialRequests, all: network }, null, 2));
  writeFileSync(`${OUT}axe-${name}.json`, JSON.stringify(axe.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, tags: v.tags, count: v.nodes.length, nodes: v.nodes.slice(0, 8).map((n) => ({ target: n.target, summary: n.failureSummary, html: n.html.slice(0, 200) })) })), null, 2));
  writeFileSync(`${OUT}focus-${name}.json`, JSON.stringify(focus, null, 2));
  writeFileSync(`${OUT}console-${name}.json`, JSON.stringify(consoleMsgs, null, 2));
  writeFileSync(`${OUT}timing-${name}.json`, JSON.stringify({ loadMs, ...timing }, null, 2));

  const bytes = network.reduce((s, r) => s + (r.bytes || 0), 0);
  console.log(`${name}: requests=${network.length} (initial ${initialRequests}) bytes=${(bytes / 1024 / 1024).toFixed(2)}MB imgs=${dom.images.length} videos=${dom.videos.length} links=${dom.links.length} axe=${axe.violations.length} console=${consoleMsgs.length} overflow=${dom.scrollWidth > dom.innerWidth} height=${dom.scrollHeight}`);
  await ctx.close();
}
await browser.close();
