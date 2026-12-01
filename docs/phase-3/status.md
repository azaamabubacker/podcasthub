# Phase 3 — Core frontend: status

**Branch:** `phase-3-core-frontend` · **Date:** 2026-12-01 · **Plan:** `docs/superpowers/plans/2026-12-01-phase-3-core-frontend.md`

## Shipped
- Next.js 16.4.6 (App Router, React 19.3, React Compiler), TypeScript strict, Tailwind 4.3. No runtime dependencies beyond `next`, `react` and `react-dom`.
- `/studios` (View) and 9 pre-rendered `/studios/<slug>` pages, each with its own title, description, canonical, OG image and JSON-LD. `/` redirects to `/studios`; unknown sets return 404.
- One-screen explorer:
  - full-bleed selected photo with cross-fade
  - prev/next/dots and ←/→ keys for photos
  - video created only when Play is pressed
  - all 9 sets in the strip (9-column grid on desktop, one swipeable row on mobile)
  - location and guest filters with dimming, auto-select, empty state and reset
  - Details dialog
  - URL updates without reload
  - thumbnail links still work without JavaScript
- Data typed from `docs/phase-1/studios.json` (generator `scripts/generate-studios.mjs`). Dunkin shows "Description coming soon." No prices.
- Booking goes through the `BookingProvider` interface (`src/lib/booking`); the external implementation uses the 9 verified URLs.
- Accessibility:
  - skip link, landmarks, a single page H1
  - visible focus ring
  - names that include the visible text ("Book this set: View (opens booking.podcasthub.ae in a new tab)")
  - 44 px controls
  - reduced motion
  - normal page scrolling when the viewport is shorter than 500 px

## Verification (this session)
| Check | Result |
|---|---|
| `npm run lint` | 🟢 0 problems |
| `npm run typecheck` | 🟢 pass |
| `npm test` (Vitest) | 🟢 63/63 in 12 files |
| `npx playwright test` (chromium-desktop, chromium-mobile 390×844, webkit-mobile 375×667) | 🟢 36 passed, 21 skipped by design (the viewport sweep and route checks run once, in chromium-desktop) |
| No element outside the viewport at 1440×900, 1280×720, 390×844, 375×667, 360×740 | 🟢 |
| Hero sharpness (fetched width ≥ cover width) and mobile band ≤ 50% height | 🟢 |
| No video request before Play | 🟢 |
| All 9 Book CTAs = verified URLs; URL path updates | 🟢 |
| axe (WCAG 2.0/2.1/2.2 A+AA) on `/studios` and `/studios/podcasthub-x-dunkin`, all 3 projects | 🟢 0 violations |
| `npm run build` | 🟢 `/studios` static; 9 SSG set pages |

Screenshots: `docs/phase-3/screenshots/{desktop-1440x900,desktop-1280x720,mobile-390x844,mobile-375x667,mobile-360x740}.png`.

## Local Lighthouse (early signal only)
Measured on `localhost` with `next start`. **Not comparable to the Phase 1 baseline**: no network latency to the origin, and a different host. The proper before/after comparison is in Phase 5, against the deployed URL using `audit/perf.sh`.

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Transfer | Requests |
|---|---|---|---|---|---|---|---|---|---|---|
| Mobile ×3 (each run) | 90 / 90 / 90 | 100 | 100 | 100 | 0.76 s | 3.64 / 3.68 / 3.64 s | 13–27 ms | 0 | 508 KiB | 31 |
| Desktop ×1 | 100 | 100 | 100 | 100 | 0.21 s | 0.21 s | 0 | 0 | 539 KiB | 41 |

- 🟡 Mobile LCP of 3.6 s (simulated slow 4G) is over the 2.5 s target. The LCP element is the hero `<img>`. It is preloaded with `fetchpriority=high`, and Lighthouse attributes about 0.47 s to "element render delay". Phase 5 candidates: a smaller mobile hero (`sizes` caps the request width at DPR 2), checking the cost of fonts and the hydration bundle, and the 140 ms of render-blocking CSS.
- For reference, the Phase 1 baseline loaded about 40 MB of video when idle. Here, video loads only on Play.

## Deviations from the plan
All are recorded as rulings in the ledger and listed in the final report. The main ones:
- Accessible names now use visible text plus an sr-only suffix instead of `aria-label`, because axe flagged WCAG 2.5.3.
- `.npmrc legacy-peer-deps` works around an npm 10.9 crash.
- jsdom is pinned to 26 because local Node is 23.5.

## Open for Phase 4/5
- Mobile LCP (above).
- WebKit desktop viewport sweep.
- Contrast sampling of text over photos (spec §9).
- Deploy target and access (Vercel), PSI API key for field data, VoiceOver pass, README.
