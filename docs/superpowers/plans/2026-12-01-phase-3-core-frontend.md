# Phase 3 — Core Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved one-screen `/studios` experience (all 9 sets, filters, photos, on-demand video, details, booking links) as a statically generated Next.js app.

**Architecture:** Server Components render every set's content into the HTML for `/studios` and `/studios/[slug]`. One client island (`StudioExplorer`) owns selection, photo index, filters, video and URL sync. Data is typed local TS generated from `docs/phase-1/studios.json`. Booking goes through a `BookingProvider` interface (external implementation now; Phase 6 swaps it).

**Tech Stack:** Next.js (App Router, latest stable, default output), TypeScript strict, Tailwind CSS v4, `next/font`, `next/image` custom loader, Vitest + Testing Library + jsdom, Playwright + `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-01-studios-redesign-design.md` (read §5–§9 before any task). Visual reference: `docs/phase-2/approved-prototype.html`.

## Global Constraints
- App lives at repo root (`src/`, `package.json`); `audit/` stays separate and untouched.
- No runtime dependencies beyond `next`, `react`, `react-dom`.
- No invented data: copy, capacity, features, media, booking URLs come only from `docs/phase-1/studios.json`; hours and shared rooms only from spec §5.3. Dunkin `tagline`/`description` = `null`, `features` = `[]`. No prices.
- No `<video>` element and no video request before the user presses Play. No autoplay.
- One-screen: `html, body { height:100%; overflow:hidden }`; shell `100dvh`; no element outside the viewport at 1440×900, 1280×720, 390×844, 375×667, 360×740. Exception: `@media (max-height: 500px)` restores normal scrolling (spec §8).
- Tokens exactly as spec §6. Breakpoint 760px. Mobile band `46dvh`, `40dvh` when `max-height:760px`; description hidden at `max-height:680px` on mobile.
- Images via Supabase render URL: `<origin>/storage/v1/render/image/public/<path>?width=W&height=round(W*9/16)&quality=82&resize=cover`. Never `format=origin`.
- All external links `target="_blank" rel="noopener"` with "(opens in new tab)" in the accessible name.
- Commit after every task with a Conventional Commit message ending in the `Co-Authored-By` trailer.

## Review Focus
- Deep link to a non-default set (`/studios/the-study`): must render that set server-side with its photo as the priority image (no View flash). → Task 5 test + Task 9 e2e.
- Rapid set switching while a backdrop image or video is still loading: the last selection must win; no stale image/video shown. → Task 6 test (`ignores stale image load`).
- Filter that excludes the selected set and then yields zero matches: status text, reset button, selection unchanged when zero matches. → Task 7 test.
- Short/zoomed viewport (`max-height:500px`): content must remain reachable via page scroll, not clipped. → Task 9 e2e.
- Image or video failure (404/blocked CDN): placeholder / "Video unavailable", no broken-image icon, no console error. → Task 6 tests + Task 9 e2e with route abort.

---

### Task 1: Scaffold, tooling, tokens

**Files:**
- Create (via `create-next-app`): `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/globals.css`, `eslint.config.mjs`
- Create: `vitest.config.ts`, `vitest.setup.ts`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `src/app/fonts.ts`
- Modify: `.gitignore` (add `/test-results`, `/playwright-report`, `/coverage`)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `test:e2e` (`playwright test`); Tailwind theme tokens `bg, card, surface, line, line-strong, text, text-2, primary, highlight` as `--color-*`; fonts `--font-display` (Archivo, variable `wdth` axis) and `--font-sans` (Inter) from `src/app/fonts.ts`.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack` (answer prompts non-interactively; keep existing files).
- [ ] **Step 2:** Install dev deps: `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @playwright/test @axe-core/playwright`; `npx playwright install chromium webkit`.
- [ ] **Step 3:** `globals.css`: `@theme` with spec §6 tokens; `html,body{height:100%;overflow:hidden;background:var(--color-bg);color:var(--color-text)}`; `@media (max-height:500px){html,body{overflow:auto}}`; global `:focus-visible{outline:3px solid var(--color-highlight);outline-offset:3px}`; reduced-motion rule disabling transitions.
- [ ] **Step 4:** `playwright.config.ts`: `webServer: npm run build && npm run start` on port 3100; projects `chromium-desktop` (1440×900), `chromium-mobile` (390×844, isMobile), `webkit-mobile` (375×667).
- [ ] **Step 5: Smoke test** `tests/e2e/smoke.spec.ts`: `GET /` returns 200 and has no console errors.
- [ ] **Step 6:** Run `npm run lint && npm run typecheck && npm test -- --passWithNoTests && npm run test:e2e` → all pass.
- [ ] **Step 7: Commit** `chore: scaffold Next.js app with tokens, Vitest and Playwright`.

### Task 2: Types and verified data

**Files:**
- Create: `src/types/studio.ts`, `src/data/locations.ts`, `src/data/studios.ts`, `scripts/generate-studios.mjs`
- Test: `src/data/studios.test.ts`

**Interfaces:**
- Produces (exact):
```ts
export type LocationId = 'media-city' | 'difc' | 'szr';
export interface OpeningHours { days: string; opens: string; closes: string }
export interface Location { id: LocationId; label: string; shortName: string; address: string; hours: OpeningHours[] }
export interface StudioImage { src: string; alt: string; width: 1440; height: 810 }
export interface StudioSet {
  id: string; slug: string; name: string; locationId: LocationId; venue: string;
  capacity: { max: number; label: string };
  tagline: string | null; description: string | null; features: string[];
  images: StudioImage[]; video: { src: string } | null; sharesRoomWith: string[];
}
export const LOCATIONS: Record<LocationId, Location>;   // src/data/locations.ts
export const STUDIOS: readonly StudioSet[];              // src/data/studios.ts, API sort order
```
- `images[].src` is the Supabase **object path** after `/object/public/` (e.g. `setup-images/view-1.jpg`); `alt` = `"<name>, <location label>, photo <n>"`.

- [ ] **Step 1: Write failing test** `studios.test.ts`:
  - `STUDIOS.length === 9`; slugs unique and equal `['view','aura','delegate','the-lounge','podcasthub-x-dunkin','the-boardroom','amber','the-study','inner-space']`.
  - For each set, `id`, `name`, `capacity.max`, `capacity.label`, `features`, image paths, video path equal the matching entry in `docs/phase-1/studios.json` (read the JSON in the test).
  - Dunkin: `tagline === null && description === null && features.length === 0`.
  - `sharesRoomWith`: aura↔amber, delegate↔inner-space, all others `[]`.
  - `LOCATIONS['szr'].hours[0]` = `{days:'Mon–Sat',opens:'11:00',closes:'20:00'}`; media-city `10:00–22:00`; difc `11:00–20:00`.
- [ ] **Step 2:** `npm test -- studios` → FAIL (module missing).
- [ ] **Step 3:** `scripts/generate-studios.mjs` reads `docs/phase-1/studios.json` and writes `src/data/studios.ts` (typed literal, header comment "generated, hand-reviewed"); add `sharesRoomWith` from spec §5.3; write `locations.ts` by hand from spec §5.3 (labels "S Tower, Media City" / "Sky Tower, DIFC" / "Studio Republik, SZR"; shortNames Media City / DIFC / SZR; addresses from `studios.json`).
- [ ] **Step 4:** `npm test -- studios` → PASS.
- [ ] **Step 5: Commit** `feat: typed studio and location data from verified inventory`.

### Task 3: Pure helpers and image loader

**Files:**
- Create: `src/lib/studios/filter.ts`, `src/lib/studios/photos.ts`, `src/lib/studios/format.ts`, `src/lib/images.ts`
- Test: `src/lib/studios/*.test.ts`, `src/lib/images.test.ts`

**Interfaces:**
- Produces:
```ts
export type GuestFilter = 0 | 1 | 2 | 3 | 5;               // 0 = Any; 3 = "3–4"
export type LocationFilter = 'all' | LocationId;
export function matches(set: StudioSet, f: { location: LocationFilter; guests: GuestFilter }): boolean;
export function nextPhoto(index: number, count: number, dir: 1 | -1): number;   // wraps
export function findSetIndex(slug: string | undefined): number;                 // -1 if unknown; undefined → 0
export function titleCase(s: string | null): string | null;                     // "BRIGHT & CINEMATIC" → "Bright & Cinematic"
export function renderUrl(path: string, width: number): string;                 // spec URL format
export function supabaseLoader(p: { src: string; width: number; quality?: number }): string; // next/image loader
export const HERO_SIZES_DESKTOP = 'max(100vw, 178dvh)';
export function heroSizesMobile(viewportHeightIsShort: boolean): string;         // '82dvh' | '72dvh' (band*16/9)
```
- [ ] **Step 1: Failing tests:** `matches` table: guests 3 keeps Aura(5), Delegate(4), drops View(2); location `difc` keeps only Dunkin; guests 5 + location `szr` → none. `nextPhoto(2,3,1)===0`, `nextPhoto(0,3,-1)===2`. `findSetIndex('the-study')===7`, `findSetIndex('nope')===-1`, `findSetIndex(undefined)===0`. `titleCase('CORPORATE & PREMIUM')==='Corporate & Premium'`, `titleCase(null)===null`. `renderUrl('setup-images/view-1.jpg',1920)` equals `https://rzquckrxhsmgpddzokzj.supabase.co/storage/v1/render/image/public/setup-images/view-1.jpg?width=1920&height=1080&quality=82&resize=cover`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5: Token contrast test** `src/lib/contrast.test.ts` with a `contrastRatio(hexA, hexB): number` helper in `src/lib/contrast.ts`: `text-2`/`bg` ≥ 4.5, `primary`/`bg` ≥ 4.5, `#FFFFFF`/`#0066D6` ≥ 4.5, `highlight`/`bg` ≥ 3 (focus ring). Run → PASS.
- [ ] **Step 6:** `next.config.ts`: `images: { loader: 'custom', loaderFile: './src/lib/images.ts', deviceSizes: [640,828,1080,1440,1920,2560] }`.
- [ ] **Step 7: Commit** `feat: studio filtering, photo, image URL and contrast helpers`.

### Task 4: Booking provider

**Files:** Create `src/lib/booking/types.ts`, `src/lib/booking/external.ts`, `src/lib/booking/index.ts`; Test `src/lib/booking/external.test.ts`

**Interfaces:**
- Produces: `interface BookingProvider { setHref(set: StudioSet): string; homeHref(): string; opensInNewTab: boolean }`; `export const booking: BookingProvider` (from `index.ts`, currently `externalBooking`).
- [ ] **Step 1: Failing test:** for every set, `booking.setHref(set)` equals that set's `booking.url` in `docs/phase-1/studios.json`; `homeHref() === 'https://booking.podcasthub.ae/'`; `opensInNewTab === true`.
- [ ] **Step 2–4:** FAIL → implement (`https://booking.podcasthub.ae/set?setup=${set.id}`) → PASS.
- [ ] **Step 5: Commit** `feat: replaceable booking provider with external implementation`.

### Task 5: Routes, header, server-rendered page, SEO

**Files:**
- Create: `src/components/site/Header.tsx`, `src/app/page.tsx` (redirect), `src/app/studios/page.tsx`, `src/app/studios/[slug]/page.tsx`, `src/app/not-found.tsx`, `src/components/studios/StudiosPage.tsx` (server), `src/components/studios/SetPanel.tsx` (server), `src/lib/seo.ts`
- Test: `src/components/studios/StudiosPage.test.tsx`, `tests/e2e/routes.spec.ts`

**Interfaces:**
- Consumes: `STUDIOS`, `LOCATIONS`, `booking`, `titleCase`, `renderUrl`.
- Produces: `StudiosPage({ initialIndex }: { initialIndex: number })`; `SetPanel({ set, index, hidden }: …)` renders `<article id="set-<slug>" aria-labelledby="set-<slug>-name" hidden={hidden}>` with eyebrow, `<h2>` name, tagline, description ("Description coming soon." when null), chips, guests, hours, shared-room note, Book CTA (`booking.setHref`), Details button; `buildMetadata(set | null)` and `buildJsonLd()` in `seo.ts`; `[slug]/page.tsx` exports `generateStaticParams()` (9 slugs), `dynamicParams = false`, `generateMetadata`.
- [ ] **Step 1: Failing component test:** rendering `StudiosPage initialIndex={7}` → 9 `article` elements, only `set-the-study` visible; its CTA href = The Study booking URL with accessible name `Book The Study on booking.podcasthub.ae (opens in new tab)`; Dunkin article contains "Description coming soon."; a single `h1` "PodcastHub studios in Dubai" (visually hidden).
- [ ] **Step 2: Failing e2e** `routes.spec.ts`: `/` redirects to `/studios`; `/studios/the-study` HTML (via `request.get`) contains `The Study` in `<title>` and canonical `/studios/the-study`; the priority hero `<img>` / preload link references `studio-republik/the-study/01.jpg`; `/studios/nope` → 404.
- [ ] **Step 3:** Implement. Layout starts with a skip link `Skip to studio list` → `#sets`. Header per spec §5.1 (nav hrefs: `https://podcasthub.ae/services`, `/location`, `/blog`; Studios = `/studios` with `aria-current="page"`).
- [ ] **Step 4:** `npm test && npm run test:e2e -- routes` → PASS; `npm run build` lists `/studios` + 9 `/studios/[slug]` as static (●/○).
- [ ] **Step 5: Commit** `feat: static studios routes with server-rendered set panels and SEO`.

### Task 6: StudioExplorer — selection, backdrop, strip, photos, video

**Files:**
- Create: `src/components/studios/StudioExplorer.tsx` (client), `Backdrop.tsx`, `SetStrip.tsx`, `SetThumb.tsx`, `MediaControls.tsx`, `src/hooks/useStudioState.ts`
- Modify: `StudiosPage.tsx` (wrap panels + strip in `StudioExplorer`)
- Test: `src/components/studios/StudioExplorer.test.tsx`

**Interfaces:**
- Produces: `useStudioState(initialIndex)` → `{ index, photo, playing, videoError, select(i), step(dir), setPhoto(i), togglePlay(), onVideoError() }`; `select` resets `photo=0, playing=false` and calls `history.replaceState(null,'',`/studios/${slug}`)` (`/studios` for index 0).
- `SetThumb` renders `<a href="/studios/<slug>">` (click intercepted → `select`), accessible name `"<name>, <location label>, <capacity label>"`, `aria-current="true"` when selected.
- `Backdrop` renders `next/image` (`fill`, `priority` only for the initial set's photo 0, `sizes` from Task 3 constants) keyed by `slug-photo`; cross-fades; on `onError` shows charcoal placeholder with set name; only the latest requested image may become visible.
- `MediaControls`: prev/next (44×44), dots (`aria-current`), Play button (`aria-pressed`, label "Play video"/"Pause video"). Video element created only when `playing`; `onError` → hide video, status "Video unavailable".
- [ ] **Step 1: Failing tests:**
  - clicking the "The Study…" thumb shows `set-the-study`, hides `set-view`, sets `location.pathname` to `/studios/the-study`.
  - next ×3 cycles photo 0→1→2→0 (dot `aria-current`).
  - no `video` element in the DOM until Play is clicked; after click one `video` with `muted`, `loop`, `playsInline`, `src` = set video URL; selecting another set removes it.
  - `ignores stale image load`: select Aura then View quickly; firing Aura's image `load` after View's must not make Aura visible.
  - backdrop `error` → placeholder text contains set name; video `error` → "Video unavailable".
  - ←/→ keys change photo; not when focus is inside the strip.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat: interactive studio explorer with on-demand video`.

### Task 7: Filters and empty state

**Files:** Create `src/components/studios/Filters.tsx`; Modify `StudioExplorer.tsx`, `SetStrip.tsx`, `useStudioState.ts`; Test `src/components/studios/Filters.test.tsx`

**Interfaces:**
- Consumes: `matches`, `GuestFilter`, `LocationFilter`.
- Produces: state `filters: {location, guests}`, `setLocation`, `setGuests`, `resetFilters`; non-matching thumbs get `data-dim="true"` (opacity .28, still focusable); count text `"<n> of 9 sets match"` in `aria-live="polite"`.
- [ ] **Step 1: Failing tests:** groups labelled "Filter by location" / "Filter by guests" with `aria-pressed`; choose DIFC → 8 thumbs dimmed, selection jumps to Dunkin; choose guests 5 then SZR → count "No sets match. Try fewer guests.", a "Reset filters" button, selection unchanged; reset → all undimmed, count "9 of 9 sets match".
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat: location and guest filters with empty state`.

### Task 8: Details dialog

**Files:** Create `src/components/studios/DetailsDialog.tsx`; Modify `SetPanel.tsx`/`StudioExplorer.tsx`; Test `DetailsDialog.test.tsx`

**Interfaces:** `DetailsDialog({ set, open, onClose })` using native `<dialog>` (`showModal`); title `h2`, tagline, full description (or "Description coming soon."), chips, Close button.
- [ ] **Step 1: Failing tests:** clicking Details opens the dialog with the selected set's full description; Escape closes; focus returns to the Details button. (jsdom: polyfill `HTMLDialogElement.prototype.showModal/close` in `vitest.setup.ts`.)
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5: Commit** `feat: accessible set details dialog`.

### Task 9: One-screen responsive layout + e2e verification

**Files:** Modify component class names / `globals.css`; Create `tests/e2e/studios.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/helpers.ts`

**Interfaces:** `helpers.ts`: `expectNoOverflow(page)` (no element with rect outside the viewport except inside `#sets` and the backdrop; `scrollWidth<=innerWidth`, `scrollHeight<=innerHeight`), `collectConsoleErrors(page)`.
- [ ] **Step 1:** Port layout from `docs/phase-2/approved-prototype.html` into Tailwind classes per spec §5.1 (desktop 9-col strip; mobile one-row snap strip `flex:0 0 calc((100vw - 48px)/3.3)`, right-edge fade, band sizes, hide rules).
- [ ] **Step 2: E2E `studios.spec.ts`** for viewports 1440×900, 1280×720, 390×844, 375×667, 360×740:
  - `expectNoOverflow` passes; zero console errors.
  - zero requests matching `/setup-videos/` before clicking Play; ≥ 1 after.
  - for each of the 9 thumbs: click → Book CTA `href` equals `studios.json` URL; URL path updates.
  - deep link `/studios/the-study` shows The Study without first showing View (assert initial HTML visible article).
  - JS disabled context: clicking a thumb link navigates to `/studios/<slug>` and shows it.
  - `max-height:500px` viewport (900×480): page scrolls and the Book CTA is reachable.
  - route-abort `**/render/image/**` for one set → placeholder visible, no console error.
- [ ] **Step 3: E2E `a11y.spec.ts`:** axe (wcag2a/aa, wcag21aa, wcag22aa) zero violations on `/studios` and `/studios/podcasthub-x-dunkin` at desktop + mobile; keyboard journey: Tab → skip link → strip; Enter on a thumb selects; Tab reaches Book CTA.
- [ ] **Step 4:** `npm run lint && npm run typecheck && npm test && npm run test:e2e` → all pass.
- [ ] **Step 5: Commit** `feat: one-screen responsive layout with e2e and a11y coverage`.

### Task 10: Phase verification

**Files:** Create `docs/phase-3/status.md`, screenshots `docs/phase-3/screenshots/*.png`
- [ ] **Step 1:** `npm run build && npm run start`; capture screenshots at the 5 viewports (reuse Playwright) into `docs/phase-3/screenshots/`.
- [ ] **Step 2:** Local Lighthouse (mobile + desktop, 1 run each, `audit/perf.sh http://localhost:3100/studios` variant) as an early signal only; record numbers labelled "local, not comparable to baseline".
- [ ] **Step 3:** `status.md`: what shipped, test counts and results, screenshots, local Lighthouse, deviations from spec, open items for Phase 4.
- [ ] **Step 4: Commit** `docs: Phase 3 status and verification evidence`.

---

## Phases 4–5 (outline; detailed plans written after Phase 3 review)
- **Phase 4:** fixes from Phase 3 review; contrast-sampling e2e (spec §9); WebKit desktop project; image/video failure polish; zoom/reflow verification; any discovery gaps found in review.
- **Phase 5:** deploy to Vercel (needs user's account/access), `audit/perf.sh <url>` 5× before/after vs `docs/phase-1/performance.md`, PSI field data with API key, VoiceOver pass, README (setup, architecture, trade-offs, tests, limitations, deployment), human acceptance.
