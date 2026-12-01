# Phase 1 — Baseline performance report

**Target:** https://podcasthub.ae/studios · **Date:** 2026-12-01 · **Rerun:** `bash audit/perf.sh && node audit/summarize-lh.mjs`

## Environment & limitations
- macOS (Darwin 25.5), user home network. **Not measured from the UAE**, so absolute network timings won't match local users.
- Lighthouse 13.6.0 CLI, Chrome 158 headless, `simulate` throttling. CPU benchmarkIndex ≈ 3800.
  - Mobile: Moto G-class emulation, RTT 150 ms, 1.6 Mbps, 4× CPU slowdown.
  - Desktop: `--preset=desktop`, RTT 40 ms, 10 Mbps, 1× CPU.
- 5 runs per form factor. Each metric is reported as its own median.
- Raw data:
  - `audit/out/lh/*.json`
  - `audit/out/lh-summary.json`
  - `audit/out/curl.csv`
  - `audit/out/network-*.json`
  - `audit/out/probe.json`
- 🔴 **Field data (CrUX) not obtained:** the PageSpeed Insights API returned `Quota exceeded` (shared anonymous quota). Retry with an API key before Phase 5. All numbers below are **lab** numbers; there is no INP claim.
- Third-party tags (GTM, Ads, Meta, Clarity) were included because they're part of the real page.

## Document request timings (curl ×5, cache-busted)

| Metric | Median | Range |
|---|---|---|
| DNS | 4 ms | 2–4 ms (resolver cached; not a cold DNS figure) |
| TCP connect | 136 ms | 129–138 ms |
| TLS done | 282 ms | 267–295 ms |
| TTFB | 471 ms | 426–523 ms |
| Total document | 636 ms | 579–697 ms |

- Document size 129 KB (uncompressed), HTTP/2.
- `cache-control: public, max-age=0, must-revalidate` (Vercel `x-vercel-cache: DYNAMIC` on first request).
- 🔵 The HTML is an SPA shell plus large inline JSON-LD. No studio content is in the HTML; all of it is rendered client-side after fetching from Supabase.

## Lighthouse medians (lab)

| Metric | Mobile | Desktop | Target |
|---|---|---|---|
| Performance | **71** (62, 68, 71, 72, 73) | **88** (84, 88, 88, 92, 94) | ≥ 90 / ≥ 95 |
| Accessibility | 100 | 96 | 100 |
| Best practices | 77 | 77 | — |
| SEO | 100 | 100 | ≥ 95 |
| FCP | 1.2 s | 1.1 s | — |
| LCP | **6.1 s** | 1.3 s | ≤ 2.5 s |
| Speed Index | 5.4 s | 1.8 s | — |
| TBT (diagnostic) | 162 ms | 0 ms | — |
| CLS | 0 | 0.0001 | ≤ 0.1 |
| Transfer (until LH stops) | 5.3 MB | 6.2 MB | — |
| Requests | 96 | 96 | — |

**Failing or low audits (both form factors unless noted)**
- `unused-javascript`: ~283 KiB.
- `render-blocking`: 150–230 ms (Google Fonts CSS).
- `lcp-discovery`: LCP image not discoverable in the HTML and `loading=lazy`.
- `unsized-images`: no `width`/`height` on `<img>`.
- `cache-insight`: ~254 KiB, because 5 videos are `no-cache`.
- `image-delivery`: 64–287 KiB, mainly oversized images for their display size (WebP is already negotiated; no AVIF).
- `legacy-javascript`: 21 KiB.
- `third-party-cookies`: 10.
- Mobile only: main-thread 3.1 s, bootup 1.5 s, TTI 11.6 s.

## Media loading (Playwright, unthrottled, no user interaction)

| Measure | Desktop | Mobile |
|---|---|---|
| Video bytes in first 10 s idle | **39.7 MB** (10 requests) | **39.8 MB** (10 requests) |
| Total page bytes (full capture) | 43.2 MB / 102 requests | 42.9 MB / 107 requests |
| By type (desktop) | media 41.7 MB · images 2.6 MB · JS 0.93 MB · fonts 46 KB · CSS 16 KB | |
| `prefers-reduced-motion: reduce` | 1 of 9 videos still plays; 4.8 MB of video downloaded | |

- 🔴 **Confirmed:** every set's video downloads on load even though the videos are `preload="metadata"` and off-screen. The page pulls about 40 MB on mobile with no interaction.
- 🔵 Lighthouse under-reports this because it stops tracing near the load event (5–6 MB). The real-user cost is about 7× higher.
- 🟡 Hypothesis: on a real 4G connection, the video downloads compete with images and JS, hurting LCP and interactivity. The data cost also matters for mobile users on metered plans.

## Caching summary

| Asset | Cache-Control | Verdict |
|---|---|---|
| `/assets/*` (hashed JS/CSS/img) | `public, max-age=31536000, immutable` (CF HIT) | 🟢 |
| Supabase photos/posters | `public, max-age=31536000` | 🟢 |
| 4 videos (View, Lounge, Boardroom, Study) | `public, max-age=31536000` | 🟢 |
| 5 videos (Aura, Delegate, Dunkin, Amber, Inner Space) | `no-cache` | 🔴 revalidates every visit |
| HTML | `max-age=0, must-revalidate` | 🟢 expected for HTML |
| Google Fonts CSS | `private, max-age=86400` | 🟡 third-party, render-blocking |

## Rendering timeline (Playwright navigation timing, unthrottled)
- Desktop: TTFB 502 ms, FCP 908 ms, DCL 1203 ms, load 2671 ms.
- Mobile: TTFB 492 ms, FCP 760 ms, DCL 1250 ms, load 2373 ms.
- 🔵 Console: one warning, ``hero-1-1920.webp preloaded but not used``. No JS errors.
