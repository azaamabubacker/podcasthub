# PodcastHub — Project Requirements

## 1. Context and objective

Redesign https://podcasthub.ae/studios as a technical interview project, with the booking experience at https://booking.podcasthub.ae/ added in the final phase.

This is a greenfield project with no access to the original source code, private APIs, database or infrastructure. We have freedom over architecture and design. Deliver a premium, cinematic, fast, accessible and mobile-first experience that makes studio options easy to discover and demonstrates effective agentic development and rapid delivery.

## 2. Technology and constraints

- Next.js, TypeScript and Tailwind CSS.
- Three.js / React Three Fiber is optional and must provide demonstrable user value.
- Select other dependencies only when justified.
- Use typed local studio data and publicly accessible media where reuse is permitted.
- No dependency on private APIs or unnecessary backend infrastructure.
- No Figma or existing design files are available; use visual mockups or browser prototypes for approval.
- Do not invent studio details, prices or media. Mark unverified information explicitly.
- Do not create real bookings, charge payments or modify production systems.

## 3. Priorities

Performance, readability, accessibility, mobile usability and discoverability are mandatory. Premium cinematic design must complement, not compromise, these priorities. Keep the architecture simple, maintainable and extensible.

## 4. Development phases

### Phase 1 — Discovery and baseline audit

- Inspect the public studios page using browser automation on desktop and mobile.
- Inventory all studios, configurations, locations, capacities, features, descriptions, images, videos, poster assets, CDN sources and booking links.
- Verify studio-to-booking mappings and public media accessibility.
- Audit navigation, information hierarchy, readability, accessibility, mobile usability and studio discoverability.
- Measure response timings (DNS, connection, TLS, TTFB and total document request), browser rendering, request count, transfer sizes, media loading and caching.
- Run Lighthouse on mobile and desktop; record median results across five comparable runs where practical. Record environment, throttling and test limitations. Distinguish lab metrics from field Core Web Vitals.
- Capture screenshots and document confirmed issues separately from hypotheses.

**Exit criteria:** functional and media inventories, baseline performance report, accessibility/usability findings and prioritized improvement opportunities. No application implementation in this phase. Detailed booking discovery is deferred to Phase 6.

### Phase 2 — Design and architecture

- Explore multiple original design concepts and present desktop/mobile visual mockups or browser prototypes.
- Preferred direction: cinematic luxury combined with intelligent studio discovery, using immersive photography, editorial typography, a restrained dark palette and warm accents. This is a starting point, not a fixed design.
- Consider Obsidian (#101010), Charcoal (#1D1D1D), Champagne (#D6AC76), Ivory (#F5F1E9) and Muted (#A3A3A3); validate brand suitability and contrast. Consider Manrope and Inter for typography.
- Define information architecture, responsive layouts, design tokens, component structure, media strategy and typed data model.
- Keep booking integration replaceable so that Phase 6 does not require rebuilding the studios experience.
- Evaluate design options against performance, readability, accessibility, mobile usability, discovery and delivery complexity.

**Exit criteria:** approved visual direction, technical specification and phased implementation plan. Obtain human approval before full implementation.

### Phase 3 — Core frontend

- Build the Next.js application foundation and reusable components.
- Implement responsive navigation, cinematic hero, studio listings and studio information.
- Preserve all verified studio content, photography, videos, locations and capacities.
- Provide accessible media controls, optimized responsive images, deferred video loading and graceful media fallbacks.
- Implement SEO metadata, semantic HTML, keyboard navigation and reduced-motion support.
- Preserve verified external studio-specific booking links; do not implement booking yet.

**Exit criteria:** working responsive studios page, accurate content and media, functioning external booking links, automated tests and phase verification.

### Phase 4 — Enhanced studio discovery

- Make it easy to discover, filter, explore, compare and select suitable studios without excessive scrolling.
- Implement location and guest-capacity filters; consider feature filters and comparison if justified by discovery findings.
- Provide clear studio details, interactive galleries and on-demand video previews.
- Ensure filters have useful empty states and clear reset behavior.
- Use optional 3D only when accurate assets are available and it improves spatial understanding. Load it on demand, provide accessible non-3D alternatives and handle unsupported WebGL gracefully.
- Avoid scroll hijacking, mandatory autoplay, excessive animation and unnecessary dependencies.

**Exit criteria:** complete and intuitive studio discovery experience, verified on mobile and desktop, with functional and end-to-end tests.

### Phase 5 — Optimization and acceptance

- Optimize image/video delivery, caching, rendering, fonts, JavaScript and interaction responsiveness.
- Verify readability, contrast, keyboard operation, focus management, screen-reader compatibility, reduced motion, touch targets and responsive layouts.
- Test supported browsers, media failures, navigation, filters and external booking links.
- Run automated accessibility checks plus manual checks; automated scores alone do not establish WCAG compliance.
- Repeat baseline performance tests under equivalent conditions and report before/after results honestly.

**Exit criteria:** independently deployable studios application, passing tests, accessibility audit, performance comparison and human acceptance. Booking remains an external redirect until Phase 6.

### Phase 6 — Booking experience (final development phase)

Only begin after Phase 5 acceptance.

- Inspect the existing public booking journey using browser automation without creating a real booking or making payment.
- Document entry points, guest and studio selection, shared resources, calendar, time slots, session duration, availability, packages, custom bundles, add-ons, pricing, discounts, customer fields, checkout, confirmation and error states where observable.
- Propose a booking design consistent with the approved studios design system.
- Implement a complete integrated demo journey: studio/guest selection, date and time, service packages and applicable add-ons, price summary, customer details validation, simulated checkout and confirmation.
- Preserve selections when navigating between steps and when entering booking from a studio.
- Use typed service interfaces and mock implementations for availability, pricing, booking and payment. Clearly label simulated data and actions. Do not collect real payment card information or claim live availability.
- Evaluate account history, rescheduling and custom bundles only after core booking functionality is complete; document any excluded functionality.
- Test successful and failed booking scenarios, invalid capacity, unavailable slots, validation and backward navigation.
- Repeat integrated performance and accessibility testing.

**Exit criteria:** approved and verified integrated booking demo, end-to-end tests, final verification report and deployable project. Real production availability, payment processing and email delivery are outside the initial demo scope.

## 5. Quality targets

| Metric | Target |
| --- | --- |
| Mobile Lighthouse performance | >= 90 |
| Desktop Lighthouse performance | >= 95 |
| Lighthouse accessibility | 100 |
| Lighthouse SEO | >= 95 |
| LCP | <= 2.5 seconds |
| INP | <= 200 ms where field measurement is available |
| CLS | <= 0.1 |
| Accessibility | WCAG 2.2 AA target |
| Broken media / internal links | Zero |
| Unhandled browser errors | Zero during tested journeys |
| Mobile horizontal overflow | None at supported viewport sizes |

Treat these as engineering targets, not claims of achieved performance. Report measured results and justified exceptions. Use lab TBT as a diagnostic metric, not a substitute claim for field INP.

## 6. Deliverables

- Discovery, functionality and media inventories.
- Baseline performance and usability audit.
- Approved desktop/mobile designs, design system and architecture specification.
- Phased implementation plans and working application source code.
- Automated functional and end-to-end tests.
- Accessibility and before/after performance reports.
- Integrated booking demo in the final phase.
- README covering setup, architecture, trade-offs, test commands, known limitations and deployment.
- Deployable interview demonstration.

## 7. Execution and acceptance

Use the agentic development principles in CLAUDE.md and the installed Superpowers skills. Maintain concise phase status, decisions, open questions and verification evidence. Complete each phase before moving to the next. Escalate significant business ambiguities or design decisions; resolve routine technical issues autonomously. Prioritize working software and rapid delivery over unnecessary documentation.

Start with Phase 1 only. Present the discovery findings before proceeding to design. Booking implementation is explicitly deferred to Phase 6.
