// Read-only extraction of booking.podcasthub.ae visual tokens (no clicks, no forms).
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch();
const out = {};
for (const [name, opts] of Object.entries({ desktop: { viewport: { width: 1440, height: 900 } }, mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } })) {
  const p = await (await b.newContext(opts)).newPage();
  await p.goto('https://booking.podcasthub.ae/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `../docs/phase-1/screenshots/booking-home-${name}.png`, fullPage: true });
  out[name] = await p.evaluate(() => {
    const cnt = (m, k) => m.set(k, (m.get(k) || 0) + 1);
    const colors = new Map(), bgs = new Map(), fonts = new Map(), radii = new Map(), borders = new Map(), shadows = new Map();
    for (const e of document.querySelectorAll('body *')) {
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { cnt(colors, s.color); cnt(fonts, `${s.fontFamily.split(',')[0]} ${s.fontWeight} ${s.fontSize}`); }
      if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') cnt(bgs, s.backgroundColor);
      if (s.backgroundImage !== 'none' && !s.backgroundImage.startsWith('url')) cnt(bgs, s.backgroundImage.slice(0, 140));
      if (s.borderRadius !== '0px') cnt(radii, s.borderRadius);
      if (s.borderTopWidth !== '0px' && s.borderTopStyle !== 'none') cnt(borders, `${s.borderTopWidth} ${s.borderTopColor}`);
      if (s.boxShadow !== 'none') cnt(shadows, s.boxShadow.slice(0, 120));
    }
    const top = (m, n = 12) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n);
    const pick = (sel) => { const e = document.querySelector(sel); if (!e) return null; const s = getComputedStyle(e); return { text: e.innerText.trim().slice(0, 40), font: s.fontFamily, size: s.fontSize, weight: s.fontWeight, color: s.color, bg: s.backgroundColor, bgImg: s.backgroundImage.slice(0, 160), radius: s.borderRadius, pad: s.padding, ls: s.letterSpacing, tt: s.textTransform }; };
    const btns = [...document.querySelectorAll('button')].filter(e => e.innerText.trim()).slice(0, 8).map(e => { const s = getComputedStyle(e); return { text: e.innerText.trim().slice(0, 30), bg: s.backgroundColor, bgImg: s.backgroundImage.slice(0, 120), color: s.color, radius: s.borderRadius, border: `${s.borderTopWidth} ${s.borderTopColor}`, font: `${s.fontFamily.split(',')[0]} ${s.fontWeight} ${s.fontSize}`, shadow: s.boxShadow.slice(0, 100) }; });
    const fontFaces = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight} ${f.style}`);
    const cssVars = {};
    for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.selectorText === ':root' || r.selectorText === '.dark') for (const p of r.style) if (p.startsWith('--')) cssVars[`${r.selectorText} ${p}`] = r.style.getPropertyValue(p).trim(); } catch {} }
    return { title: document.title, bodyBg: getComputedStyle(document.body).backgroundColor, bodyBgImg: getComputedStyle(document.body).backgroundImage.slice(0, 200), h1: pick('h1'), h2: pick('h2'), h3: pick('h3'), colors: top(colors), bgs: top(bgs), fonts: top(fonts, 15), radii: top(radii), borders: top(borders, 8), shadows: top(shadows, 6), btns, fontFaces: [...new Set(fontFaces)], cssVars, text: document.body.innerText.slice(0, 1500) };
  });
}
writeFileSync('out/booking-theme.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.desktop, null, 1).slice(0, 9000));
await b.close();
