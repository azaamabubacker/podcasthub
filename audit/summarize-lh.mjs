// Median Lighthouse summary across runs. Usage: node summarize-lh.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = new globalThis.URL('./out/lh/', import.meta.url).pathname;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const res = {};
for (const preset of ['mobile', 'desktop']) {
  const runs = readdirSync(dir).filter((f) => f.startsWith(preset)).map((f) => JSON.parse(readFileSync(dir + f)));
  const row = (r) => ({
    perf: Math.round(r.categories.performance.score * 100), a11y: Math.round(r.categories.accessibility.score * 100),
    bp: Math.round(r.categories['best-practices'].score * 100), seo: Math.round(r.categories.seo.score * 100),
    fcp: r.audits['first-contentful-paint'].numericValue, lcp: r.audits['largest-contentful-paint'].numericValue,
    tbt: r.audits['total-blocking-time'].numericValue, cls: r.audits['cumulative-layout-shift'].numericValue,
    si: r.audits['speed-index'].numericValue, ttfb: r.audits['server-response-time']?.numericValue,
    bytes: r.audits['total-byte-weight'].numericValue, requests: r.audits['network-requests']?.details?.items?.length,
  });
  const rows = runs.map(row);
  const median = Object.fromEntries(Object.keys(rows[0]).map((k) => [k, med(rows.map((x) => x[k]))]));
  const first = runs[0];
  res[preset] = {
    runs: rows, median,
    env: { lighthouse: first.lighthouseVersion, ua: first.environment.hostUserAgent, benchmarkIndex: first.environment.benchmarkIndex, throttling: first.configSettings.throttling, method: first.configSettings.throttlingMethod, formFactor: first.configSettings.formFactor },
    lcpElement: first.audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet,
    failing: Object.values(first.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable').map((a) => `${a.id}: ${a.displayValue || ''} (${a.score})`),
  };
  console.log(preset, JSON.stringify(median));
  console.log('  per-run perf', rows.map((r) => r.perf).join(','), '| lcp el', res[preset].lcpElement?.slice(0, 120));
  console.log('  env', JSON.stringify(res[preset].env));
  console.log('  failing:\n   ' + res[preset].failing.join('\n   '));
}
writeFileSync(new globalThis.URL('./out/lh-summary.json', import.meta.url), JSON.stringify(res, null, 2));
