# Phase 1 Discovery Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Reproducible baseline audit of https://podcasthub.ae/studios.

**Architecture:** Standalone Node scripts in `audit/` write raw JSON to `audit/out/`; curated markdown + screenshots go to `docs/phase-1/`.

**Tech Stack:** Node 23, Playwright (Chromium), @axe-core/playwright, Lighthouse CLI (local Chrome), curl.

**Spec:** `docs/superpowers/specs/2026-12-01-phase-1-discovery-design.md`

## Global Constraints
- Public pages only; never submit booking forms or payments.
- No invented data; unverified items labeled `UNVERIFIED`.
- Viewports: desktop 1440×900, mobile 390×844.
- 5 runs per timing/Lighthouse measurement; report median.
- Record environment and limitations in every report.

## Review Focus
- Lazy-loaded content (scroll-triggered) missed by extraction → scroll full page before extracting.
- Videos with `preload=none` / source set by JS → read `currentSrc`, `<source>`, `data-*` attributes.
- Booking links opening via JS (no `href`) → log click targets without following past landing page.
- CDN rejecting HEAD → fall back to ranged GET (`Range: bytes=0-0`).
- Lighthouse run variance → keep all 5 raw reports; median by perf score.

---

### Task 1: Tooling setup
- [ ] `audit/package.json` with `playwright`, `@axe-core/playwright`, `lighthouse`; `npx playwright install chromium`.
- [ ] Verify: `npx playwright --version` and `npx lighthouse --version` print versions.

### Task 2: Page capture + extraction (`audit/capture.mjs`)
- [ ] For each viewport: load, scroll to bottom, wait for network idle; full-page screenshot → `docs/phase-1/screenshots/{desktop,mobile}-full.png`.
- [ ] Extract: headings outline, nav links, all `a[href]`, `img` (src, srcset, alt, natural/rendered size, loading), `video`/`source` (src, poster, autoplay, muted, preload, controls), background-image URLs, studio blocks → `audit/out/dom-{viewport}.json`.
- [ ] Network log (url, type, status, bytes, cache-control, content-type) → `audit/out/network-{viewport}.json`.
- [ ] Console errors + horizontal overflow check (`scrollWidth > innerWidth`).
- [ ] Verify: files exist and screenshot shows studios.

### Task 3: Accessibility probe (`audit/a11y.mjs`)
- [ ] axe-core scan both viewports → `audit/out/axe-{viewport}.json`.
- [ ] Tab through first 40 focus stops, record element + visible focus indicator → `audit/out/focus.json`.
- [ ] Verify: violation counts printed.

### Task 4: Media + link verification (`audit/check-urls.mjs`)
- [ ] For every unique media/booking URL from Task 2: status, content-type, content-length, cache-control, final URL after redirects → `audit/out/urls.json`.
- [ ] Verify: zero unchecked URLs.

### Task 5: Timing + Lighthouse (`audit/perf.sh`)
- [ ] `curl -w` ×5 → DNS, connect, TLS, TTFB, total; median.
- [ ] Lighthouse ×5 mobile (default) + ×5 desktop (`--preset=desktop`) → `audit/out/lh/`.
- [ ] PSI API (no key) for CrUX field data, if any.
- [ ] Verify: 10 reports present; medians computed.

### Task 6: Reports
- [ ] `docs/phase-1/studios.json` + `inventory.md` (studios, media, booking mapping).
- [ ] `performance.md`, `accessibility-usability.md` (confirmed vs hypotheses), `opportunities.md` (prioritized).
- [ ] Commit.
