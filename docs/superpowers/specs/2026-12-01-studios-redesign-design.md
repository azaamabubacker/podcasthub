# PodcastHub Studios Redesign — Design & Technical Specification

**Status:** visual direction approved 2026-12-01 · **Covers:** Phases 3–5 (studios app); Phase 6 booking hooks only.
**Inputs:** `REQUIRMENTS.md`, `docs/phase-1/*`, approved prototype `docs/phase-2/approved-prototype.html` (+ screenshots `approved-desktop-1440.png`, `approved-mobile-390.png`, side-by-side `approved-desktop-mobile.html`).

## 1. Intent

A premium, cinematic studios page that lets a visitor see every PodcastHub set, narrow by location and guest count, inspect one set (photos, video, copy, capacity, hours) and jump to booking — all on **one screen with no page scrolling**, on desktop and mobile. It must fix the Phase 1 baseline problems (40 MB idle video, 6.1 s mobile LCP, one-set-per-screen discovery, hidden mobile content) and look consistent with the existing booking app, which visitors land on next.

It is an interview demo of rapid agentic delivery: working, verified software beats breadth.

## 2. Goals, non-goals, anti-goals

**Goals**
- All 9 verified sets discoverable from the first screen; filter by location and guests.
- One-screen layout (`100dvh`, no page scroll in either axis) from 360×640 to 2560×1440.
- Sharp hero imagery; video only on explicit request.
- Quality targets from `REQUIRMENTS.md` §5 (mobile Lighthouse perf ≥ 90, desktop ≥ 95, a11y 100, SEO ≥ 95, LCP ≤ 2.5 s, CLS ≤ 0.1, zero broken media, zero console errors, no horizontal overflow).
- Booking integration behind an interface so Phase 6 swaps the implementation, not the UI.

**Non-goals (this spec)**
- Booking flow, availability, prices, payments (Phase 6).
- Other site pages (home, blog, services, Arabic `/ar`). Header links to them point to the live site.
- 3D. No accurate spatial assets exist; Phase 1 found no need. Revisit only if assets appear.
- CMS / backend. Data is typed local TypeScript.
- Light theme (booking app has one; dark only for now).

**Anti-goals (failure even if it "works")**
- Any page-level scroll or horizontal overflow at supported sizes.
- Autoplaying or preloading video; any video bytes before the user presses Play.
- Invented content: copy, prices, hours, features or media not in `docs/phase-1/studios.json` or verified sources.
- Blurry hero image (image requested below the rendered device-pixel size).
- Text over imagery that fails WCAG AA contrast.

## 3. Constraints

- Next.js (App Router, latest stable at scaffold time) + TypeScript (strict) + Tailwind CSS. No other runtime UI dependency unless justified in the plan.
- Static generation for every route on Next.js default output (not `output: 'export'`); target host **Vercel** *(builder call: keeps server redirects and the image optimiser as a fallback)*. Deploy access to be confirmed with the user at Phase 5.
- Media stays on PodcastHub's public Supabase storage (hot-linked; reuse permission `UNVERIFIED`, acceptable for the demo, flag in README). No media committed to the repo.
- Booking links: the 9 verified `https://booking.podcasthub.ae/set?setup=<uuid>` URLs; global "Book Now" → `https://booking.podcasthub.ae/`.
- Never invent data. Dunkin has no copy → shows "Description coming soon." No prices anywhere.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Cinematic hero + filterable card grid (scrolling page) | Simplest, great SEO; but scrolling page | Superseded |
| B. Split explorer (list + preview) | App-like; weaker mobile, more scroll | Rejected |
| C. Editorial chapters by location (booking-site styling) | Strong story; most scrolling, hidden cards in rails | Superseded |
| **D. One-screen cinematic switcher** (user's reference `podcasthub-cinematic.html`): full-bleed selected-set photo, info panel, bottom strip of all sets + filters | Zero page scroll, fastest discovery; needs careful SEO + small-screen fitting | **Chosen by user** |

Visual theme: user chose the **booking.podcasthub.ae theme** (replacing the champagne palette) for brand continuity with the booking app.

## 5. Experience specification

### 5.1 Layout (approved prototype is the reference)
- Shell: CSS grid `rows: auto 1fr auto; columns: minmax(0,1fr)` at `height:100dvh`, `overflow:hidden` on `html, body`.
- **Header:** logo (wordmark "Podcast**Hub**", Hub in primary), nav (Studios [current], Services, Locations, Blog → live site URLs), `عربي` pill (→ `https://podcasthub.ae/ar`), "Book Now" CTA (→ booking home, new tab). Nav hidden < 760 px.
- **Stage (desktop ≥ 760 px):** two columns `minmax(0,520px) 1fr`. Left: info panel. Right-bottom: media controls (prev, dots, next, Play video).
- **Backdrop:** selected set's photo, `object-fit: cover`, full viewport behind everything, with gradients: left-to-right dark fade (≈ 94% → 0 by 70% width), bottom fade for the strip, light top fade for the header.
- **Info panel:** eyebrow (`<location label> · Set n of 9`), H1-level set name (display font), tagline (title-case, primary colour), description (clamped 4 lines desktop / 2 mobile), feature chips, facts row (guests label, hours, "Shares a room with X" in highlight colour), actions ("Book this set ↗" primary CTA, "Details" pill), note "Opens booking.podcasthub.ae with this set selected."
- **Strip:** filters row (Location: All / Media City / DIFC / SZR; Guests: Any / 1 / 2 / 3–4 / 5; "n of 9 sets match") + 9 set thumbnails. Desktop: 9-column grid, always fits. Mobile: **one horizontally scrollable row** (≈ 3.3 cards visible, scroll-snap, hidden scrollbar, right-edge fade), only the strip scrolls.
- **Mobile (< 760 px):** backdrop is a top band (`--band: 46dvh`; `40dvh` when height ≤ 760 px). Media controls sit at the band's bottom, above the info. Chips and note hidden. Description hidden when height ≤ 680 px (available in Details).
- **Details dialog:** native `<dialog>` with name, tagline, full description, features, close. Focus trapped, Esc closes, focus returns to "Details".

### 5.2 Behaviour
- **Selection:** clicking a thumbnail selects it; selected thumb gets 2 px primary ring + raised; info, backdrop and booking link update; photo index resets to 0; on mobile the strip scrolls the selection into view.
- **URL state:** each set has its own pre-built URL `/studios/<slug>`; `/studios` shows View. Selecting a thumbnail updates the URL with `history.replaceState` (no navigation, no reload). Direct visits render that set server-side (correct priority image, no flash). Unknown slug → 404 page linking to `/studios`. Filters are not in the URL.
- **Photos:** prev/next and dots cycle the set's 3 photos (wrap-around); ← / → keys do the same unless focus is in the strip or a dialog. Cross-fade 450 ms (none under reduced motion).
- **Video:** "▶ Play video" creates the `<video>` (muted, loop, playsinline, poster = photo 1) only on click, shows it when `canplay`; button becomes "❚❚ Pause video" (`aria-pressed`). Changing set/photo stops and removes it. No video element exists before the click. Video failure → stay on photo, show "Video unavailable" status.
- **Filters:** non-matching thumbnails dim to 28% opacity (stay focusable and selectable, `aria-disabled` not used); layout never reflows. Guests filter matches `capacity.max ≥ lower bound` of the chosen option: Any → all, 1 → ≥ 1, 2 → ≥ 2, 3–4 → ≥ 3, 5 → ≥ 5. If the selected set stops matching, select the first match. Zero matches → status "No sets match. Try fewer guests." and a "Reset filters" button.
- **Image failure:** thumbnail or backdrop `onerror` → charcoal placeholder with set name; no broken-image icon.

### 5.3 Content rules
- Copy, capacity, features, media and booking URL come verbatim from `docs/phase-1/studios.json`. Taglines rendered title-case (source is uppercase).
- Hours (booking-site footer, verified 2026-12-01): S Tower Mon–Sat 10 AM–10 PM; Studio Republik and Sky Tower Mon–Sat 11 AM–8 PM; Sunday closed.
- Shared rooms (booking-site grouping): Aura ↔ Amber, Delegate ↔ Inner Space.
- Display location labels: "S Tower, Media City", "Sky Tower, DIFC", "Studio Republik, SZR". Filter short names: Media City, DIFC, SZR.
- Set order: API `sort_order` (View, Aura, Delegate, The Lounge, PodcastHub x Dunkin, The Boardroom, Amber, The Study, Inner Space).

## 6. Design system (tokens from booking.podcasthub.ae, `docs/phase-2/booking-theme-tokens.json`)

| Token | Value | Use |
|---|---|---|
| `bg` | `#0A0C13` | page |
| `card` | `#171B25` | thumbnails, dialog |
| `surface` | `#222838` | active tab |
| `line` / `line-strong` | `#262B38` / `#3A4150` | borders, rings |
| `text` / `text-2` | `#FDFEFE` / `#C3C7D1` | body / secondary |
| `primary` | `#74A3E4` | taglines, icons, selection ring |
| `cta` | gradient `#1A8BF5 → #0066D6`, white text | primary buttons |
| `highlight` | `#F5B82E` | focus ring, shared-room note |
| radius | 999 (pills), 18 (cards/dialog), 12 (thumbs), 14/16 (tabs) | |
| fonts | Archivo (display, `font-stretch:125%`, 700), Inter (body 400–700) via `next/font` (self-hosted, `display: swap`) | |

Contrast checks required in tests: `text-2` on `bg` ≥ 4.5:1; `primary` on `bg` ≥ 4.5:1 (≈ 7.6); white on `#0066D6` ≥ 4.5:1 (CTA text must sit on the darker half; verify). Text over the photo is only in the left (desktop) or below-band (mobile) dark zones; gradient strength must keep ≥ 4.5:1 for `text-2` against the brightest photo region underneath — verified per set with an automated sample (see §9).

## 7. Architecture

- **Routes:** `/` → redirect to `/studios`; `/studios` (= View) and `/studios/[slug]` (9 pages via `generateStaticParams`, `dynamicParams = false`), same page component with `initialSlug`; each has its own metadata and canonical. `not-found` page. *(Builder call, from the spec review: a static page can't read `?set=`, so per-set paths keep deep links and no-JS working and avoid loading the wrong hero image.)*
- **Rendering:** the page is a Server Component that renders **all 9 sets' content into the HTML** (info panels as `<article>`s; only the selected one visible, others `hidden` but present for SEO/no-JS) and the strip. A single small client island (`StudioExplorer`) owns selection, photo index, filters, video and URL sync. No-JS fallback: the URL's set is visible; thumbnails are `<a href="/studios/<slug>">` links (JS intercepts the click and switches in place), so selection still works by full navigation.
- **Data:** `src/data/studios.ts` (typed, generated once from `studios.json`, hand-reviewed), `src/data/locations.ts`. Types in `src/types/studio.ts`:
  - `LocationId = 'media-city' | 'difc' | 'szr'`
  - `Location { id, label, shortName, address, hours: { days: string; opens: string; closes: string }[] }`
  - `StudioSet { id (booking uuid), slug, name, locationId, venue, capacity: { max: number; label: string }, tagline: string | null, description: string | null, features: string[], images: { src: string; alt: string; width: 1440; height: 810 }[], video: { src: string } | null, sharesRoomWith: string[] /* slugs */ }`
- **Booking boundary:** `src/lib/booking/types.ts` `interface BookingProvider { setHref(set: StudioSet): string; homeHref(): string; opensInNewTab: boolean }`; Phase 3 implementation `externalBooking` (current URLs). Components only call the provider (via a module-level `booking` export). Phase 6 adds an internal provider without touching components.
- **Images:** custom `next/image` loader for Supabase render URLs (`/render/image/public/<path>?width=W&height=round(W*9/16)&quality=82&resize=cover`). Backdrop `sizes` computed to cover the crop (desktop `max(100vw, 178dvh)`, mobile `band*16/9`), `priority` for the initial set's photo 1 only. Thumbnails `sizes` ≈ card width, lazy except the first 5. Source photos are 1440×810: on > 1× DPR wide screens the backdrop is upscaled — accepted, documented.
- **Video:** created on demand (§5.2); no `<video>` element and no video request before the click. User-initiated play is allowed under reduced motion; autoplay never.
- **Fonts:** `next/font/google` (self-hosted at build), subsets latin.
- **Analytics/tags:** none.
- **Components** (`src/components/studios/`): `StudioExplorer` (client), `Backdrop`, `SetInfo`, `MediaControls`, `SetStrip`, `SetThumb`, `Filters`, `DetailsDialog`; `src/components/site/Header`. Pure helpers in `src/lib/studios/` (`filterSets`, `nextPhoto`, `slugToIndex`, `titleCase`, `imageUrl`) — unit-tested.
- **SEO:** metadata (title "Podcast Studios in Dubai — 9 Sets | PodcastHub", description, canonical, OG image = View photo 1 render), JSON-LD `ItemList` of the 9 sets + `LocalBusiness` for 3 locations (data from §5.3 only), semantic landmarks, one visually-hidden page H1 "PodcastHub studios in Dubai"; each set name is an H2 styled as the large display title.

## 8. Accessibility requirements
- Skip link to the strip; landmarks: header, main (stage), nav "All studio sets" (strip).
- All controls ≥ 44×44 px on touch (thumbnails, tabs ≥ 32 px high with ≥ 8 px spacing allowed per 2.5.8, prev/next 40 → raise to 44).
- Visible focus ring (`highlight`, 3 px) on every interactive element.
- `aria-live="polite"` on the info panel name and filter count; thumbnails have accessible names "View, S Tower, Media City, 1–2 guests"; booking CTA name "Book View on booking.podcasthub.ae (opens in new tab)".
- Filters are toggle buttons with `aria-pressed` in labelled groups.
- Decorative backdrop `aria-hidden`; image alts on thumbnails empty (name is in the button).
- Reduced motion: no transitions, no smooth scroll.
- Zoom to 200%: content may clip on the one-screen layout → at `max-height: 500px` or zoom, fall back to normal page scrolling (`overflow:auto` on body) rather than hiding content. This is the only allowed scroll exception (WCAG 1.4.10 reflow beats the no-scroll goal).

## 9. Testing & verification
- **Unit (Vitest):** helpers in `src/lib/studios/*`, booking provider URLs equal `studios.json`, data integrity (9 sets, unique slugs, every image/booking URL from `studios.json`, Dunkin copy null).
- **Component (Vitest + Testing Library):** selection updates info + CTA href; filters dim/auto-select/empty state/reset; Details dialog focus; Play creates video only on click.
- **E2E (Playwright, Chromium + WebKit, viewports 1440×900, 1280×720, 390×844, 375×667, 360×740):** no element outside viewport and no document scroll; zero console errors; zero video requests before Play; selecting each set changes CTA to its verified URL and the URL to `/studios/<slug>`; deep link `/studios/<slug>` renders that set; JS-disabled thumbnail navigation; keyboard-only journey; axe-core zero violations.
- **Media check:** every image URL used returns 200 `image/*` (reuse `audit/build-inventory.mjs` logic).
- **Contrast sample:** Playwright samples backdrop pixels under the info text bounds for each set and asserts ≥ 4.5:1 for `text-2`.
- **Performance:** `audit/perf.sh <deployed-url>` (5× Lighthouse mobile/desktop, same settings as baseline) in Phase 5; compare to `docs/phase-1/performance.md`.

## 10. Phases
Phases run in order; each ends with verification evidence and a short status for the user. Phase 3 is planned in detail now. Phases 4–5 are outlined here and get their own detailed plans once the previous phase is reviewed. Human acceptance is required at the end of Phase 5 (`REQUIRMENTS.md` §4).

- **Phase 3 — Core frontend:** scaffold, tokens, data, booking provider, header, one-screen explorer with selection, photos, filters, details dialog, on-demand video, SEO, unit + component tests, first e2e. Deliverable: working `/studios` meeting §5–§8.
- **Phase 4 — Enhanced discovery:** a11y and UX hardening from Phase 3 review (no-JS fallback, deep links, empty states polish, zoom/reflow fallback), full e2e matrix incl. WebKit, contrast sampling, image-failure states. (Most Phase 4 requirements — filters, galleries, on-demand video — are pulled into Phase 3 because the approved design depends on them.)
- **Phase 5 — Optimization & acceptance:** deploy, Lighthouse before/after, bundle and image tuning, manual screen-reader pass (VoiceOver), README, acceptance.

## 11. Left to the builder
- Exact component file boundaries within §7, Tailwind config style (v4 `@theme` tokens), animation easing, test file layout, icon implementation (inline SVG), copy of the "Video unavailable" / empty-state strings (plain, factual).

## 12. Open items / risks
- Media reuse permission `UNVERIFIED` (README disclaimer).
- 1440 px source photos limit sharpness on hi-DPI wide screens.
- Supabase render endpoint negotiates WebP from the `Accept` header (verified 2026-12-01: 104 KB WebP vs 196 KB JPEG at 1920w); no AVIF. Do not pass `format=origin`.
- PageSpeed field data needs an API key for Phase 5.
