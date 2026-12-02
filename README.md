# PodcastHub Studios — redesign

A one-screen, cinematic redesign of [podcasthub.ae/studios](https://podcasthub.ae/studios), built as a technical interview project in agentic development. It shows all 9 PodcastHub studio sets across 3 Dubai locations. Visitors can filter by location and guests, browse photos, play videos only when they ask to, and jump to the existing booking platform with the chosen set preselected.

> **Status:** Phases 1–4 complete; Phase 5 (deploy, performance before/after, acceptance) and Phase 6 (integrated booking demo) are next. See [Project phases](#project-phases).

| Desktop (1440×900) | Mobile (390×844) |
|---|---|
| ![Desktop](docs/phase-4/screenshots/desktop-1440x900.png) | ![Mobile](docs/phase-4/screenshots/mobile-390x844.png) |

## Highlights
- **Everything on one screen, no page scroll.**
  - Full-bleed photo of the selected set, its details, and a strip of all 9 sets with filters.
  - The strip is a 9-column grid on desktop and one swipeable row on mobile.
  - Below 500 px of height, the page falls back to normal scrolling so zoomed users never lose content.
- **Video only on request.** No `<video>` element and no video bytes exist until Play is pressed. The original page downloaded about 40 MB of video while idle.
- **Server-rendered and static.**
  - `/studios` plus 9 pre-built `/studios/<slug>` pages, each with its own title, canonical, OG image and JSON-LD.
  - Selection updates the URL in place.
  - Thumbnail links still work without JavaScript.
- **Accessible.**
  - Skip link, landmarks and visible focus.
  - Accessible names that include the visible text.
  - Native modal dialog, reduced-motion support, arrow-key and swipe photo navigation.
  - axe WCAG 2.2 AA: 0 violations.
  - Text over photos sampled at ≥ 7:1 contrast.
- **Honest data.**
  - Every name, capacity, feature, photo, video and booking link comes from the Phase 1 inventory of the live site.
  - Missing copy (PodcastHub x Dunkin) is shown as "Description coming soon"; nothing is invented.
  - No prices.

## Tech stack
| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, static generation, React Compiler), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 with design tokens from booking.podcasthub.ae |
| Fonts | Archivo (display, wide) + Inter via `next/font` (self-hosted) |
| Images | `next/image` with a custom loader for Supabase Storage image transforms (WebP negotiated) |
| Unit/component tests | Vitest 5 + Testing Library + jsdom |
| E2E / a11y | Playwright (Chromium + WebKit, desktop + mobile) + `@axe-core/playwright` |

Runtime dependencies are only `next`, `react` and `react-dom`.

## Getting started
**Prerequisites:**
- Node.js 23.5+ (tested on 23.5.0) and npm 10.
- Playwright browsers for e2e: `npx playwright install chromium webkit`.

```bash
npm install          # .npmrc sets legacy-peer-deps (works around an npm 10.9 resolver crash)
npm run dev          # http://localhost:3000/studios
```

Production build:

```bash
npm run build
npm run start        # http://localhost:3100/studios
```

## Scripts
| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm run start` | Production build / serve on port 3100 |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | Generates route types, then `tsc --noEmit` |
| `npm test` | Vitest unit + component tests (71) |
| `npm run test:e2e` | Playwright: builds and starts a fresh server, then runs all projects |
| `npm run test:contrast` | Opt-in pixel-sampling contrast check: 9 sets × 3 photos × 2 viewports, about 1–4 min |

## Architecture
```
src/
├─ app/
│  ├─ studios/page.tsx            /studios (View)
│  ├─ studios/[slug]/page.tsx     9 static set pages (generateStaticParams, dynamicParams=false)
│  ├─ layout.tsx, fonts.ts, globals.css (tokens + layout), not-found.tsx
├─ components/
│  ├─ site/Header.tsx
│  └─ studios/
│     ├─ StudiosPage.tsx          server: skip link, header, server-rendered set panels
│     ├─ SetPanel.tsx             server: one set's copy, facts, Book CTA, Details button
│     ├─ StudioExplorer.tsx       client island: selection, photos, video, filters, dialog, URL sync
│     ├─ Backdrop.tsx             cross-fading hero image (stale loads ignored), on-demand video
│     ├─ MediaControls.tsx, SetStrip.tsx, SetThumb.tsx, Filters.tsx, DetailsDialog.tsx
├─ hooks/ useStudioState.ts (reducer + filters), useSwipe.ts (touch/pen only)
├─ data/  studios.ts (generated from the inventory), locations.ts (addresses, hours)
├─ lib/
│  ├─ booking/                    BookingProvider interface + external implementation
│  ├─ studios/                    filter, photos, format helpers
│  ├─ images.ts                   Supabase render URLs, next/image loader, hero `sizes`
│  ├─ seo.ts                      metadata, JSON-LD, safe JSON-LD serialisation
│  └─ contrast.ts                 WCAG contrast ratio
└─ types/studio.ts
```

**Key decisions**
- **Server-rendered content, one small client island.** All 9 set panels are in the HTML (good for SEO and no-JS). `StudioExplorer` only toggles which one is visible and owns the interactive state.
- **Booking is replaceable.** Components call `booking.setHref(set)` and `booking.homeHref()` from `src/lib/booking`. The current `externalBooking` uses the 9 verified `booking.podcasthub.ae/set?setup=<id>` links. Phase 6 swaps the implementation, not the UI.
- **Data is typed and local.** `scripts/generate-studios.mjs` turns `docs/phase-1/studios.json` (captured from the live page and its public Supabase API) into `src/data/studios.ts`, which is then hand-reviewed. Hours and shared rooms come from booking.podcasthub.ae.
- **Media stays on PodcastHub's public Supabase storage** and is hot-linked, not committed. The render endpoint negotiates WebP, so the loader never forces `format=origin`.
- **Theme:** the colours, type and shapes of booking.podcasthub.ae, chosen so the studios page and the booking flow feel like one product.

## Testing
- **Unit and component (Vitest):**
  - data integrity against the inventory
  - filters, photo cycling, URL helpers, booking URLs, SEO, contrast maths
  - selection, stale image loads, on-demand video, image and video failures
  - filters and empty state, Details dialog focus handling, swipe detection
- **E2E (Playwright)**, across `chromium-desktop`, `webkit-desktop`, `chromium-mobile` (390×844) and `webkit-mobile` (375×667):
  - no element outside the viewport and no document scroll at 1440×900, 1280×720, 390×844, 375×667 and 360×740
  - hero fetched sharp enough
  - zero video requests before Play
  - all 9 Book links verified
  - deep links, no-JS navigation, no route prefetch on load
  - broken-photo placeholder, 200% zoom reachability, real touch swipe
  - axe WCAG 2.0/2.1/2.2 A+AA, keyboard journey
- **Contrast:** `npm run test:contrast` hides the text, screenshots what is behind it, and checks the text colour against the 95th-percentile brightest background pixel. Worst case is 7.16:1 at 1440×900 and 7.54:1 at 390×844.

## Project phases
| Phase | Status | Evidence |
|---|---|---|
| 1. Discovery & baseline audit | ✅ | `docs/phase-1/` (inventory, `studios.json`, performance, a11y/usability, opportunities) |
| 2. Design & architecture | ✅ approved | `docs/phase-2/` (prototype, screenshots, tokens), `docs/superpowers/specs/` |
| 3. Core frontend | ✅ | `docs/phase-3/status.md` |
| 4. Enhanced discovery & hardening | ✅ | `docs/phase-4/status.md` |
| 5. Optimisation & acceptance | ⏭️ next | deploy, `audit/perf.sh` before/after, VoiceOver pass |
| 6. Integrated booking demo | ⏭️ | mock availability/pricing/payment behind typed services |

Plans live in `docs/superpowers/plans/`. Re-runnable audit scripts for the live site (Playwright, Lighthouse ×5, curl timings) are in `audit/`.

## Baseline vs now
| | Live site (Phase 1, lab median) | This app (local, Phase 3–4) |
|---|---|---|
| Idle video download | ~40 MB | 0 (on request only) |
| Lighthouse mobile perf | 71 | 90 (local, not comparable yet) |
| Mobile LCP | 6.1 s | 3.6 s (local, simulated) |
| Desktop perf | 88 | 100 (local) |
| Accessibility (Lighthouse) | 100 mobile / 96 desktop | 100 / 100 |

Local numbers come from `localhost` and aren't comparable to the baseline. Phase 5 repeats `audit/perf.sh` against the deployed URL under the same conditions.

## Trade-offs
- **One screen vs. content density.** On short phones the description is hidden and available under "Details". On mobile, sets past the third need a swipe in the strip.
- **No feature filters or comparison view.** Feature labels are inconsistent free text, and every set is already visible with location and capacity.
- **History uses `replaceState`.** Picking sets doesn't add Back-button entries.
- **The contrast suite is opt-in.** It loads 108 CDN photos and is too slow for every run.

## Known limitations
- 🟡 **Mobile LCP:** 3.6 s locally (simulated slow 4G) against a 2.5 s target. Phase 5 work.
- 🟡 **Photo resolution:** source photos are 1440 px wide, so on 2× wide screens the hero is upscaled.
- 🟡 **Media reuse permission:** not confirmed. Fine for this demo, but confirm before any public deployment.
- 🟡 **Field Core Web Vitals:** not available yet; the PageSpeed API was quota-limited.
- ⚪ **Not built here:** booking flow, prices, Arabic version, light theme, analytics. Header links for other pages go to the live site.

## Deployment
The app is fully static (Next.js default output), so it deploys as-is to **Vercel**:
1. Import the GitHub repo in Vercel (framework preset: Next.js).
2. No environment variables are needed.
3. Build command `npm run build`; install command `npm install` (`.npmrc` is honoured).

Any Node host also works with `npm run build && npm run start`.
