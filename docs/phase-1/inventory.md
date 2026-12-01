# Phase 1 — Functional & media inventory

- **Source:** https://podcasthub.ae/studios, captured 2026-12-01 (Playwright Chromium, 1440×900 + 390×844).
- **Data origin (confirmed):** the page fetches a public Supabase REST endpoint `rzquckrxhsmgpddzokzj.supabase.co/rest/v1/setups` for names, capacity, sort order, media and venue/location. The copy (tagline, description, features) is hard-coded in the JS bundle `Studios-*.js`.
- **Machine-readable:** `docs/phase-1/studios.json` (merged API + rendered copy). Raw: `audit/out/setups-api.json`, `audit/out/urls.json`, `audit/out/booking-map.json`.
- **Stack (confirmed):** Vite + React SPA (client-rendered), hosted on Vercel behind Cloudflare. Media on Supabase Storage with the image-render transform. Fonts: Bebas Neue + DM Sans (Google Fonts).

## Studios (9 sets, 3 locations)

| # | Set | Location label | Venue (API `studio.name`) | Capacity | Tagline | Features | Setup ID |
|---|---|---|---|---|---|---|---|
| 1 | View | S Tower, Media City | View | 1–2 guests | Bright & Cinematic | Skyline View, Natural Light, Multi-Cam | `0965e593` |
| 2 | Aura | S Tower, Media City | Aura&Delegate | 1–5 guests | Golden & Cinematic | Statement Lighting, Multi-Cam, Broadcast Audio | `3559ca3d` |
| 3 | Delegate | S Tower, Media City | Aura&Delegate | 1–4 guests | Corporate & Premium | 4-Seat Boardroom, Pro Mics, Cinematic Audio | `8031e34a` |
| 4 | The Lounge | Studio Republik, SZR | Studio Republik | 1–2 guests | Soft & Conversational | Twin Armchairs, Warm Under-Lighting, Pro Audio | `b0ef5b8d` |
| 5 | PodcastHub x Dunkin | Sky Tower, DIFC | Dunkin | 1–2 guests | **MISSING** | **MISSING** | `9a22b5fe` |
| 6 | The Boardroom | Studio Republik, SZR | Studio Republik | 1–2 guests | Executive & Composed | 2-Seat Table, Dual Boom Mics, Acoustic Panels | `ce5abca3` |
| 7 | Amber | S Tower, Media City | Aura&Delegate | 1–2 guests | Warm & Editorial | Twin-Camera, Warm Lighting, Pro Audio | `00ee5ef6` |
| 8 | The Study | Studio Republik, SZR | Studio Republik | 1 guest | Literary & Intimate | Solo Seat, Styled Bookshelf, Pro Mic | `6ad0f71b` |
| 9 | Inner Space | S Tower, Media City | Aura&Delegate | 1 guest | Solo & Focused | Solo Seat, Pro Mic, Editorial | `c957669c` |

- Full descriptions are in `studios.json`.
- 🟢 The capacity labels match the API `capacity` for all 9 sets.
- 🟢 The page order matches the API `sort_order` (5, 10, 20, 25, 30, 35, 40, 45, 50).
- 🔴 Dunkin has no tagline, description or features on the page. Phase 3 must not invent them; mark as `UNVERIFIED`/absent.

## Locations (from the API + JSON-LD)

| Location | Address | Hours (JSON-LD) | Sets |
|---|---|---|---|
| S Tower, Dubai Media City | S Tower (Sobha Tower), Dubai Media City | Mon–Sat 10:00–22:00 | View, Aura, Delegate, Amber, Inner Space |
| Sky Tower, DIFC (× Dunkin) | Sky Tower, DIFC | Mon–Sat 11:00–20:00 | PodcastHub x Dunkin |
| Studio Republik, SZR | Exit 41, Eiffel Building 1, Sheikh Zayed Road, Umm Al Sheif | `UNVERIFIED` (hours not captured) | The Lounge, The Boardroom, The Study |

- 🔵 Hypothesis: Aura, Delegate, Amber and Inner Space are set configurations of one physical room ("Aura&Delegate"), so they are a shared resource. This matters for booking availability (Phase 6). Not verified.

## Media (per set: 1 video + 3 photos)

- **Videos:** 9 × MP4 at `storage/v1/object/public/setup-videos/…`, 1.1–6.9 MB each, **37.0 MB total**. No WebM/HLS and no resolution variants.
  - `cache-control`: 4 are `public, max-age=31536000` (View, The Lounge, The Boardroom, The Study); 5 are **`no-cache`** (Aura, Delegate, Dunkin, Amber, Inner Space).
- **Posters:** 9 × JPEG via the render transform at `width=1280&height=720&quality=80`, 89–173 KB.
- **Photos:** 27 originals (JPEG, 20.3 MB total, max 2.1 MB). The page serves render-transform variants at 640/1080/1600w. The render endpoint negotiates format: browsers sending `Accept: image/webp` get **WebP** (1920w View: 104 KB vs 196 KB JPEG); no AVIF. *(Correction 2026-12-01: an earlier version said "JPEG only" because the audit script sent `Accept: */*`.)* JPEG averages 149 KB at 1600w.
  - 🟡 Delegate's API `images[0]` points to a `.png` (2.3 MB) while `media[1]` is `.jpg`. The page uses `media`.
- **Gallery UI:** per set "Show video" plus "Show photo 2/3/4". Only 2 of the 3 photos are in the DOM initially.
- **Other:** logo PNG 1200×867 (41 KB) shown at 66×48; `hero-1-1920.webp` (86 KB) is preloaded but **unused** on this page (console warning).
- 🟢 **Accessibility of URLs:** 128 unique URLs checked (videos, posters, photos at 3 sizes, booking, nav/footer). **0 broken.**
- 🔵 **Reuse rights:** media is publicly reachable. Reuse permission is `UNVERIFIED`; it's acceptable for an interview demo but must be confirmed before any public deployment.

## Booking links

- Global "Book Now" points to `https://booking.podcasthub.ae/` (`target=_blank`).
- Per set: `https://booking.podcasthub.ae/set?setup=<setup-id>` (`target=_blank`).
- 🟢 All 9 `setup` params equal the API set `id`.
- 🟢 All 9 open the booking app with **that set preselected** ("Continue · <Set>"), verified read-only with no clicks or forms. Screenshot: `screenshots/booking-landing-view.png`.
- 🔵 Booking steps observed on the landing page: Set → People → Length → Date & Time → Service → Add-ons. Details are deferred to Phase 6.
- 🔵 The booking app's copy differs from the studios page (e.g. its View description reads "Two white armchairs by floor-to-ceiling windows…"). Two copy sources exist.

## Navigation & page structure

- **Header:** Home, The Studio (dropdown), Blog, Contact, Book Now, Contact (button), PodcastHub Method, عربي (`/ar`). On mobile, these collapse behind "Toggle menu".
- **Body:** `<main class="h-screen overflow-y-auto snap-y snap-mandatory">`. There are 9 full-viewport slides with scroll-snap, a "01 / 09" counter, a per-slide gallery with prev/next arrows and dots, "Book This Studio", a right-edge "Jump to <Set>" dot rail (desktop only), and "Scroll for next studio".
- **After the slides:** a "Ready to record?" CTA, then the footer (Quick links, Services, 3 location links, email, phone, Instagram, legal).
- **SEO:** `<title>` "Our Studios | PodcastHub Dubai", meta description, canonical, OG/Twitter tags, `lang=en`, LocalBusiness JSON-LD with 3 sub-organizations. The H1 is `sr-only`.
- **Tracking scripts:** GTM, GA4, Google Ads, Meta Pixel, Microsoft Clarity, Cloudflare Insights, Supabase `track-event`.
