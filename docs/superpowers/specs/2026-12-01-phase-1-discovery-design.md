# Phase 1 — Discovery and baseline audit (short design)

**Intent:** baseline of https://podcasthub.ae/studios (content, media, booking links, a11y/usability, performance) to drive Phase 2 design and the Phase 5 before/after comparison. No app code. Booking discovery deferred to Phase 6.

**Goals:** functional + media inventory, booking mapping verification, baseline perf report (median of 5), a11y/usability findings, prioritized opportunities, screenshots. Confirmed issues separated from hypotheses.

**Non-goals:** app implementation, booking-flow walkthrough, any interaction that creates bookings or payments.

**Constraints:** public pages only; no invented data; record environment and limitations.

## Approaches
1. **Scripted Playwright + Lighthouse CLI + curl (picked)** — reproducible, rerunnable in Phase 5 under equal conditions.
2. Manual Chrome-extension browsing — faster to start, not reproducible.
3. PageSpeed Insights only — remote lab, no control of runs, no DOM inventory.

## Design
- Scripts in `audit/` (own `package.json`, isolated from the future app); raw outputs in `audit/out/` (gitignored), curated outputs in `docs/phase-1/`.
- Playwright (Chromium) desktop 1440×900 and mobile 390×844: full-page screenshots, DOM extraction of studios/media/links, network log (count, bytes, types, cache headers), keyboard/focus probe, axe-core scan.
- Media/link checks: HEAD/GET status, content-type, size, cache-control for every image/video/poster/booking URL.
- Timing: `curl -w` ×5 (DNS, connect, TLS, TTFB, total), median.
- Lighthouse CLI via local Chrome: 5 mobile (default simulated throttling) + 5 desktop runs, median by performance score; PSI API for CrUX field data if available.
- Environment: macOS, user's home network (not UAE) — recorded as a limitation.

**Outputs:** `docs/phase-1/{inventory.md, studios.json, performance.md, accessibility-usability.md, opportunities.md, screenshots/}`.
