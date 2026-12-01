# Phase 1 — Prioritized improvement opportunities

Ranked by user impact ÷ effort. Each item links to evidence in the Phase 1 reports.

| P | Opportunity | Fixes | Expected effect |
|---|---|---|---|
| P0 | **Load video only on demand.** Show the poster by default; play only the visible or chosen set's video, only after an explicit play or idle + in-view, and never under reduced motion or Save-Data | 40 MB idle download, A6, cache-insight | ~40 MB → < 2 MB initial on mobile |
| P0 | **Server-render studio content** (Next.js static/SSG from typed local data) with a priority hero image in the HTML | LCP 6.1 s mobile, lcp-discovery, empty HTML | LCP target ≤ 2.5 s |
| P0 | **Overview-first discovery:** compact grid/list of all 9 sets with location + guest filters, then detail | U1, U2, U4, U5 | All options visible in 1–2 screens; no forced scroll-snap |
| P1 | Modern responsive images (AVIF/WebP via `next/image`), explicit dimensions, correct `sizes` | image-delivery, unsized-images | −64 to −287 KiB per view |
| P1 | Self-hosted fonts (`next/font`), no render-blocking Google CSS | render-blocking 150–230 ms | Faster FCP |
| P1 | Keep descriptions on mobile; accessible gallery/lightbox with ≥ 44 px controls | U3, U8, A7 | Parity of information on mobile |
| P1 | Skip link, landmarks, clear focus ring, set-specific booking link names (`Book View`) | A3, A4, A5, H4 | Keyboard and screen-reader efficiency |
| P1 | Solid surfaces behind text instead of text over moving video; validate the palette against 4.5:1 | H1 | Reliable contrast |
| P2 | Long-cache all media (fix 5 `no-cache` videos), transcode loops to smaller H.264/AV1 variants | cache-insight | Repeat visits near-zero media cost |
| P2 | Ship less JS: page is static content, so minimal client JS (filters/gallery only) | unused-JS 283 KiB, TBT 162 ms | Lower TBT/INP risk |
| P2 | Optional comparison view (capacity, location, features) | U1 | Faster decision for 2–3 shortlisted sets |
| P3 | Defer third-party tags (out of scope for the demo; note only) | bootup, third-party cookies | — |

## Constraints carried into Phase 2
- Use verified data only (`studios.json`). Dunkin copy is absent and must be shown as such, not invented.
- No prices on the studios page unless verified. Flag for decision.
- Keep the 9 verified `booking.podcasthub.ae/set?setup=<id>` links as external CTAs until Phase 6.
- Media reuse permission is `UNVERIFIED`: OK for the interview demo, but confirm before a public deploy.
- Rerun `audit/perf.sh` under the same conditions in Phase 5; get CrUX with a PSI API key.
