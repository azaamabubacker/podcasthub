// Verify each "Book This Studio" link lands on a booking page naming the same studio. Read-only: no clicks, no forms.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const studios = JSON.parse(readFileSync(new globalThis.URL('../docs/phase-1/studios.json', import.meta.url))).studios;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const out = [];
for (const s of studios) {
  const p = await ctx.newPage();
  await p.goto(s.booking.url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2000);
  const text = await p.evaluate(() => document.body.innerText);
  const m = text.match(/Continue\s*·\s*([^\n]+)/); const selected = m ? m[1].trim() : null; const found = selected?.toLowerCase() === s.name.toLowerCase();
  const snippet = text.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 12).join(' | ').slice(0, 300);
  out.push({ studio: s.name, url: s.booking.url, finalUrl: p.url(), preselected: selected, matches: found, title: await p.title(), snippet });
  if (s.pagePosition === 1) await p.screenshot({ path: new globalThis.URL('../docs/phase-1/screenshots/booking-landing-view.png', import.meta.url).pathname });
  console.log(found ? 'OK  ' : 'MISS', s.name, '-> preselected:', selected);
  await p.close();
}
writeFileSync(new globalThis.URL('./out/booking-map.json', import.meta.url), JSON.stringify(out, null, 2));
await b.close();
