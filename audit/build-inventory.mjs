// Merge setups API payload + rendered DOM copy into docs/phase-1/studios.json,
// then verify every media + booking URL (status, type, size, cache headers).
// Usage: node build-inventory.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = new globalThis.URL('./out/', import.meta.url).pathname;
const DOCS = new globalThis.URL('../docs/phase-1/', import.meta.url).pathname;
const api = JSON.parse(readFileSync(`${OUT}setups-api.json`)).body;
const dom = JSON.parse(readFileSync(`${OUT}dom-desktop.json`));

// Parse rendered slides from body text: "NN / 09\nLOCATION\nName\n\nTAGLINE\n\nDescription\n\nfeat...\nX guests\nBook This Studio"
const blocks = dom.text.split(/\n(?=\d{2} \/ \d{2}\n)/).slice(1);
const copy = blocks.map((b) => {
  const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
  const [pos, locationLabel, name, ...rest] = lines;
  const end = rest.findIndex((l) => l === 'Book This Studio');
  const body = rest.slice(0, end);
  const guestsIdx = body.findIndex((l) => /guests?$/.test(l));
  const before = body.slice(0, guestsIdx);
  const hasCopy = before.length >= 2;
  return {
    position: Number(pos.slice(0, 2)), locationLabel, name,
    tagline: hasCopy ? before[0] : null,
    description: hasCopy ? before[1] : null,
    features: hasCopy ? before.slice(2) : [],
    guestsLabel: body[guestsIdx],
  };
});

const bookingByOrder = dom.links.filter((l) => l.text === 'Book This Studio').map((l) => l.href);
const IMG = (u, w, h) => u.replace('/object/public/', '/render/image/public/') + `?width=${w}&height=${h}&quality=80&resize=cover`;

const studios = copy.map((c, i) => {
  const a = api.find((x) => x.name === c.name);
  const booking = bookingByOrder[i];
  const setupId = new globalThis.URL(booking).searchParams.get('setup');
  const domVideo = dom.videos[i];
  return {
    id: a.id,
    slug: c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    name: c.name,
    pagePosition: c.position,
    apiSortOrder: a.sort_order,
    venue: a.studio.name,
    location: { label: c.locationLabel, name: a.studio.location_record.name, address: a.studio.location_record.address, id: a.studio.location_record.id },
    capacity: { max: a.capacity, label: c.guestsLabel, labelMatchesApi: new RegExp(`(^|–)${a.capacity} guests?$`).test(c.guestsLabel) },
    tagline: c.tagline, description: c.description, features: c.features,
    copyStatus: c.tagline ? 'verified-on-page' : 'MISSING-ON-PAGE',
    media: {
      video: a.media.find((m) => m.type === 'video')?.url ?? null,
      videoRendered: domVideo?.src ?? null,
      poster: domVideo?.poster ?? null,
      images: a.media.filter((m) => m.type === 'image').map((m) => m.url),
      imagesFieldDiffers: JSON.stringify(a.images) !== JSON.stringify(a.media.filter((m) => m.type === 'image').map((m) => m.url)) ? a.images : undefined,
    },
    booking: { url: booking, setupIdMatchesApiId: setupId === a.id },
  };
});

writeFileSync(`${DOCS}studios.json`, JSON.stringify({ source: 'https://podcasthub.ae/studios + public Supabase REST /setups (as fetched by the page)', capturedAt: new Date().toISOString(), studios }, null, 2));

// URL verification
const urls = new Map();
const add = (u, kind, studio) => { if (u && !urls.has(u)) urls.set(u, { kind, studio }); };
for (const s of studios) {
  add(s.media.video, 'video', s.name); add(s.media.videoRendered, 'video-rendered', s.name); add(s.media.poster, 'poster', s.name);
  s.media.images.forEach((u) => { add(u, 'image-original', s.name); add(IMG(u, 1600, 900), 'image-1600', s.name); add(IMG(u, 640, 360), 'image-640', s.name); });
  (s.media.imagesFieldDiffers || []).forEach((u) => add(u, 'image-alt-field', s.name));
  add(s.booking.url, 'booking', s.name);
}
dom.links.filter((l) => l.href?.startsWith('http')).forEach((l) => add(l.href, 'link', l.text));

const results = [];
await Promise.all([...urls].map(async ([url, meta]) => {
  try {
    const res = await fetch(url, { headers: { Range: 'bytes=0-0', 'User-Agent': 'Mozilla/5.0 PodcastHubAudit' }, redirect: 'follow' });
    const h = res.headers;
    const total = h.get('content-range')?.split('/')[1] ?? h.get('content-length');
    results.push({ url, ...meta, status: res.status, finalUrl: res.url !== url ? res.url : undefined, contentType: h.get('content-type'), bytes: total ? Number(total) : null, cacheControl: h.get('cache-control'), cdn: h.get('cf-cache-status') || h.get('x-vercel-cache') || h.get('server') });
    await res.body?.cancel();
  } catch (e) { results.push({ url, ...meta, error: String(e) }); }
}));
results.sort((a, b) => a.kind.localeCompare(b.kind) || String(a.studio).localeCompare(String(b.studio)));
writeFileSync(`${OUT}urls.json`, JSON.stringify(results, null, 2));

const bad = results.filter((r) => r.error || r.status >= 400);
console.log(`studios=${studios.length} urls=${results.length} bad=${bad.length}`);
bad.forEach((r) => console.log('BAD', r.status || r.error, r.kind, r.studio, r.url));
for (const s of studios) console.log(s.pagePosition, s.name, s.capacity.label, 'api', s.capacity.max, s.capacity.labelMatchesApi ? '' : 'MISMATCH', s.booking.setupIdMatchesApiId ? 'booking-ok' : 'BOOKING-MISMATCH', s.copyStatus, s.media.imagesFieldDiffers ? 'IMAGES-FIELD-DIFFERS' : '');
const vids = results.filter((r) => r.kind === 'video');
vids.forEach((v) => console.log('video', v.studio, (v.bytes / 1048576).toFixed(1) + 'MB', v.cacheControl));
const orig = results.filter((r) => r.kind === 'image-original');
console.log('original image total MB', (orig.reduce((s, r) => s + (r.bytes || 0), 0) / 1048576).toFixed(1), 'max MB', (Math.max(...orig.map((r) => r.bytes || 0)) / 1048576).toFixed(1));
const i1600 = results.filter((r) => r.kind === 'image-1600');
console.log('1600w images avg KB', Math.round(i1600.reduce((s, r) => s + (r.bytes || 0), 0) / i1600.length / 1024), 'types', [...new Set(i1600.map((r) => r.contentType))]);
