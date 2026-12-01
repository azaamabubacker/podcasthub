# Phase 1 — Accessibility & usability findings

- **Method:**
  - axe-core 4.x (WCAG 2.0/2.1/2.2 A+AA + best-practice) on desktop and mobile.
  - Lighthouse accessibility.
  - Scripted keyboard walk (first 40 Tab stops).
  - Computed-style colour checks.
  - Visual review of 20 screenshots in `screenshots/`.
- **Caveat:** automated tools cover only part of WCAG. No screen-reader session (VoiceOver/NVDA) was run in Phase 1.
- Raw data: `audit/out/axe-*.json`, `audit/out/focus-desktop.json`.

## Confirmed issues

| # | Issue | Evidence | WCAG | Severity |
|---|---|---|---|---|
| A1 | Desktop "Jump to <Set>" dots are 8×8 px; the active dot is 12×12 px | axe `target-size`, 9 nodes | 2.5.8 (AA) | Serious |
| A2 | Visible text is not part of the accessible name (1 control, selector `.hover:border-border`) | axe `label-content-name-mismatch` | 2.5.3 (A) | Serious |
| A3 | H1 and some content sit outside landmarks | axe `region` (desktop 1, mobile 2) | best practice | Moderate |
| A4 | No skip link; keyboard users go through 9 nav stops, then **7 stops per set** (prev, next, video, photo 2–4, book), about 70 stops before the footer | focus walk | 2.4.1 (A) | Serious |
| A5 | Most focus indicators are the browser default (`auto 1px #005FCC`) drawn over video and photos | focus walk + screenshots | 2.4.7 / 2.4.11 | Moderate (needs manual check) |
| A6 | Background videos have no pause control, and one keeps playing under `prefers-reduced-motion: reduce` | probe | 2.2.2 (A), 2.3.3 | Serious |
| A7 | Mobile prev/next photo buttons are 36×36 px and the menu toggle is 40×40 px. They pass AA (24 px) but fall short of the 44 px touch guidance | mobile check | 2.5.8 passes / 2.5.5 AAA | Minor |
| A8 | The video elements have no `aria-label` and no captions. They appear to be silent ambience loops; treat as decorative (`aria-hidden`) or label them | DOM | 1.2.x (n/a if decorative) | Minor |

## Usability & discoverability (confirmed)

- **U1 One set per screen.** Comparing 9 sets takes 9 full-viewport scrolls with mandatory scroll-snap. There's no overview, grid or list.
- **U2 No filtering.** You can't filter by location (3) or guest count (1, 2, 4, 5), which are the two decisions users make first. The booking app already has location tabs (All / S Tower / Sky Tower / Republik).
- **U3 Mobile hides descriptions.** The description paragraph is `display:none` at 390 px. Mobile users see only the tagline, features and capacity.
- **U4 Mobile hides set navigation.** The "Jump to" rail is hidden at 390 px, leaving only a "View · 1/9" pill and scrolling.
- **U5 Location is just a label.** Nothing explains what the three locations are (DIFC vs Media City vs SZR); that lives on separate `/location/*` pages.
- **U6 Inconsistent content.** PodcastHub x Dunkin has no tagline, description or features. The booking app uses different copy than the studios page.
- **U7 Two "Contact" items in the desktop header** (link + button), plus "Book Now" and "PodcastHub Method". Five actions compete in the header.
- **U8 Gallery reach.** Photos sit behind small dots and arrows on top of a full-bleed video. There's no gallery or lightbox view.
- **U9 No price signal.** Pricing isn't on the studios page; JSON-LD says "From AED 352/session" and the booking app shows AED 440/hr for View. Price is a key comparison factor. *(Displaying prices in the redesign requires verified data; flag only.)*
- 🟢 No horizontal overflow at 1440 or 390.
- 🟢 No JS errors.
- 🟢 Semantic per-set `<h2>`.
- 🟢 Descriptive image alt text ("View, S Tower, Media City, photo 1").

## Hypotheses (not verified, need manual or real-device checks)

- **H1 Contrast over video.**
  - Nav links `#818898` sit on a translucent header. Over a bright frame (the View skyline), the screenshot backdrop is about `#5F6566`, likely below 4.5:1.
  - The blue tagline `#4D91FF` on bright footage likely fails 4.5:1 even with its text-shadow.
  - axe can't evaluate text over video.
- **H2 Scroll-snap and keyboard focus.** Tabbing into an off-screen slide may not snap it fully into view.
- **H3 iOS Safari** behaviour of `h-screen` inner scrollers (100vh vs dynamic toolbar) may crop CTAs.
- **H4 Screen readers** may announce 9 identical "Book This Studio" links without the set name (the accessible name doesn't include the set).
