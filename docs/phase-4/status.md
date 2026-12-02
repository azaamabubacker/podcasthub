# Phase 4 — Enhanced discovery & hardening: status

**Branch:** `phase-4-discovery-hardening` · **Dates:** 2026-12-01 → 2026-12-02 · **Plan:** `docs/superpowers/plans/2026-12-01-phase-4-discovery-hardening.md`

## Shipped
- **Phase 3 review items:**
  - a failed thumbnail shows the set name
  - the Play/Pause button is a plain button that states its action, with no `aria-pressed`
  - JSON-LD is escaped (`<` → `<`)
  - `/studios/view` canonicalises to `/studios`
- **Swipe between photos** on touch and pen devices. Only clearly horizontal gestures on the photo area count; vertical scrolling and taps on controls are untouched (`touch-action: pan-y`).
- **Contrast fix over photography.**
  - The new pixel-sampling test found AA failures, worst 2.18:1 for the blue taglines and the "Opens booking…" note over bright photos, confirming Phase 1 hypothesis H1.
  - The overlay behind the text column is now ≥ 97% dark on desktop, and the mobile band edge is solid.
  - Worst case is now **7.16:1 (1440×900)** and **7.54:1 (390×844)** across all 9 sets × 3 photos.
- **WebKit desktop project** added. The one-screen viewport sweep now runs in Chromium and WebKit desktop.
- **Zoom reflow:** at 720×450 (the equivalent of 200% zoom) every control can be scrolled to: Book, Details, Play, Next, 9 filters and 9 thumbnails.
- **Image `sizes`** rewritten as a media condition plus `vh` (most widely supported syntax). The WebKit-desktop sharpness failure turned out to be the 2×-screen vs 1440 px source limit, not `sizes` support. Both browsers pick the largest candidate, and the check now accounts for that.

## Discovery decisions (REQUIRMENTS §4 Phase 4 "consider … if justified")
- **Feature filters: not added.** Features are inconsistent free text (`Pro Mic` / `Pro Mics` / `Pro Audio` / `Broadcast Audio`), so filtering on them would mislead.
- **Comparison view: not added.** All 9 sets, with location and capacity, are already visible at once in the strip. A compare table would break the one-screen layout.
- **3D: not added.** No accurate spatial assets exist.

## Verification (2026-12-02)
| Check | Result |
|---|---|
| `npm run lint`, `npm run typecheck` | 🟢 pass |
| `npm test` (Vitest) | 🟢 71/71 |
| `npx playwright test` (chromium-desktop, webkit-desktop, chromium-mobile, webkit-mobile) | 🟢 57 passed, 31 skipped by design |
| `npm run test:contrast` (opt-in, 9 sets × 3 photos × 2 viewports) | 🟢 2/2, worst 7.16 / 7.54 |
| Real touch swipe (CDP touch events), mutation-checked | 🟢 fails when the swipe zone is removed |

Screenshots: `docs/phase-4/screenshots/` (5 viewports, Details dialog, filter empty state).

## Test-infrastructure findings
- A stale server on :3100 produced false passes twice. Playwright now always builds and starts a fresh server (`reuseExistingServer: false`).
- The contrast suite loads 108 CDN photos (about 4 minutes cold) and timed out under parallel load. It runs serially and opt-in (`@contrast`). A stress probe showed no app-side stuck state.

## Known limitations
- 🟡 The source photos are 1440 px wide. On 2× screens the backdrop is upscaled, because the largest candidate (2560 w) can't add detail.
- 🟡 Mobile LCP of 3.6 s (local, simulated) is still above target. This is Phase 5 work.

## Open for Phase 5
- Deploy (Vercel: needs your access), Lighthouse 5× before/after against `docs/phase-1/performance.md`, PSI field data (API key).
- Mobile LCP optimisation.
- VoiceOver pass.
- README.
- Human acceptance.
