# Phase 4 — Enhanced Discovery & Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (user chose inline execution). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Close the Phase 3 review items, add touch-friendly photo browsing, and prove contrast, reflow and cross-browser layout with automated tests.

**Architecture:** Same app; changes are local to `src/components/studios/*`, `src/lib/seo.ts`, `src/app/studios/[slug]/page.tsx`, CSS, and `tests/e2e/*`. No new dependencies.

**Tech Stack:** as Phase 3.

**Spec:** `docs/superpowers/specs/2026-12-01-studios-redesign-design.md` (§5.2 behaviour, §8 a11y, §9 testing, §10 Phase 4). Phase 3 evidence: `docs/phase-3/status.md`.

## Global Constraints
- All Phase 3 Global Constraints still apply (one-screen, no video before Play, no invented data, tokens, 760px breakpoint).
- No scroll hijacking: swipe handling must only react to clearly horizontal gestures on the photo area and never block vertical page scroll in the reflow fallback (`touch-action: pan-y`).
- No new runtime dependencies.

## Discovery decisions (REQUIRMENTS §4 Phase 4 "consider … if justified")
- **Feature filters: not added.** Features are free-text per set and inconsistent (`Pro Mic` / `Pro Mics` / `Pro Audio` / `Broadcast Audio`); filtering on them would mislead. Location + guests cover the two decisions Phase 1 identified (U2).
- **Comparison view: not added.** All 9 sets are visible at once in the strip with location and capacity; a compare table would break the one-screen layout for marginal gain. Revisit if user feedback asks for it.
- **3D: not added.** No accurate spatial assets (spec §2).

## Review Focus
- A swipe that starts on a button (prev/next/Play) must still behave as a click, not a swipe.
- Vertical drags on mobile in the reflow fallback (`max-height:500px`) must scroll the page, not change photos.
- Contrast sampling must run on the brightest photo of each set, not only photo 1.
- Thumbnail placeholder must not shift layout (same box size as the image).
- `/studios/view` canonical change must not drop the page from the static build.

---

### Task 1: Phase 3 deferred minors

**Files:** Modify `src/components/studios/SetThumb.tsx`, `src/components/studios/MediaControls.tsx`, `src/lib/seo.ts`, `src/app/studios/[slug]/page.tsx`, `src/app/globals.css`; Tests `src/components/studios/StudioExplorer.test.tsx`, `src/lib/seo.test.ts`

**Interfaces:** Produces `jsonLdScript(data: unknown): string` in `src/lib/seo.ts` (JSON with `<` escaped as `<`); `buildMetadata(set)` returns canonical `/studios` for the first set (`view`).

- [ ] **Step 1: Failing tests**
  - `thumbnail image failure shows the set name placeholder`: fire `error` on Aura's thumbnail `<img>` → that thumb contains an element `.set-thumb-fallback` with text `Aura`; the `img` is gone.
  - `Play toggle is a plain button whose label states the action`: Play button has no `aria-pressed`; label `Play video` → click → `Pause video`.
  - `jsonLdScript escapes "<"`: `jsonLdScript({ a: '</script>' })` contains `\\u003c/script>` and not `</script>`.
  - `View canonicalises to /studios`: `buildMetadata(STUDIOS[0]).alternates.canonical === '/studios'`.
- [ ] **Step 2:** Run `npm test` → the 4 new tests FAIL.
- [ ] **Step 3:** Implement: `SetThumb` keeps `failed` state → renders `<span class="set-thumb-fallback">{name}</span>` inside `.set-thumb-img`; `MediaControls` drops `aria-pressed`; pages use `jsonLdScript`; `buildMetadata` canonical for index 0 = `/studios`. Update the Phase 3 test that asserted `aria-pressed`.
- [ ] **Step 4:** `npm test` → PASS; `npx playwright test routes` → PASS (`/studios/view` still 200).
- [ ] **Step 5: Commit** `fix: thumbnail fallback, plain Play toggle, safe JSON-LD, View canonical`.

### Task 2: Swipe between photos on touch

**Files:** Create `src/hooks/useSwipe.ts`; Modify `StudioExplorer.tsx`, `globals.css`; Test `src/hooks/useSwipe.test.tsx`, `tests/e2e/studios.spec.ts`

**Interfaces:** `useSwipe(onSwipe: (dir: 1 | -1) => void, opts?: { threshold?: number /* px, default 40 */ }): { onPointerDown, onPointerUp, onPointerCancel }` — fires only for touch/pen pointers when `|dx| ≥ threshold` and `|dx| > 1.5·|dy|`; ignores gestures that start on `button, a`. Attached to a `.swipe-zone` element covering the photo area (desktop: right column; mobile: band), `touch-action: pan-y`.

- [ ] **Step 1: Failing unit tests:** left swipe (dx −80, dy 5, pointerType touch) → `onSwipe(1)`; right swipe → `onSwipe(-1)`; vertical drag (dx 30, dy 120) → no call; mouse pointer → no call; gesture starting on a `<button>` → no call.
- [ ] **Step 2: Failing e2e (chromium-mobile only):** dispatch touch pointer events on `.swipe-zone` (start x=300 → end x=100) → photo dot 2 `aria-current="true"`.
- [ ] **Step 3:** Run both → FAIL. **Step 4:** Implement. **Step 5:** Run → PASS.
- [ ] **Step 6: Commit** `feat: swipe between photos on touch devices`.

### Task 3: Contrast sampling over photos

**Files:** Create `tests/e2e/contrast.spec.ts`; Modify `src/app/globals.css` only if the test fails.

**Interfaces:** e2e helper inside the spec: renders each set × each photo at 1440×900 and 390×844, screenshots the bounding box of the visible `.set-desc` (or, if hidden, the tagline) and the eyebrow, computes the **brightest 95th-percentile pixel luminance** in that box, and asserts `contrast(text-2 #C3C7D1, that pixel) ≥ 4.5` (tagline uses `#74A3E4`; ≥ 4.5 for 14 px text).
- [ ] **Step 1:** Write the spec (decode PNG with Playwright's `page.screenshot({ clip })` + a tiny PNG parser via `zlib` in the test, no new deps).
- [ ] **Step 2:** Run → record result. If any set/photo fails, strengthen the gradient in `.app-shell::after` (desktop left fade, mobile band fade) until it passes; re-run.
- [ ] **Step 3: Commit** `test: automated contrast sampling of text over studio photos`.

### Task 4: Cross-browser sweep and zoom reflow

**Files:** Modify `playwright.config.ts`, `tests/e2e/studios.spec.ts`

- [ ] **Step 1:** Add project `webkit-desktop` (Desktop Safari, 1440×900). Change the viewport-sweep `test.skip` to run in `chromium-desktop` **and** `webkit-desktop`.
- [ ] **Step 2:** Add test `200% zoom equivalent (720×450) keeps every control reachable`: viewport 720×450 → page scrolls, and Book CTA, Details, Play, every filter button and every thumbnail are reachable via `scrollIntoViewIfNeeded` + `toBeInViewport`.
- [ ] **Step 3:** Run `npx playwright test` → fix any WebKit-only failure found (record as ruling).
- [ ] **Step 4: Commit** `test: WebKit desktop sweep and zoom reflow coverage`.

### Task 5: Phase verification

**Files:** Create `docs/phase-4/status.md`, refresh `docs/phase-3/screenshots` → `docs/phase-4/screenshots/*.png`
- [ ] **Step 1:** Full suite: `npm run lint && npm run typecheck && npm test && npx playwright test`.
- [ ] **Step 2:** Screenshots at the 5 viewports + Details dialog open + filter empty state.
- [ ] **Step 3:** `status.md`: shipped, discovery decisions (above), test results, open items for Phase 5.
- [ ] **Step 4: Commit** `docs: Phase 4 status and verification evidence`.
