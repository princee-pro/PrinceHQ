# ADR-0007: Styling and motion approach

| Field | Value |
| --- | --- |
| Status | **Proposed**, amended by ADR-0008. Decisions 1 and 2 (tokens and CSS) are confirmed at Gate G1. Confirming the motion approach (decision 3) moves to Gate G2 (ADR-0008 R5). |
| Date | 2026-12-10 |
| Decided by | Lead architect, with owner review of the visual direction |
| Reversibility | Moderate |
| Related | `design/design-system-approach.md`, ADR-0008 |

## Requirement
Vision §6 to §8 and brief §17: a distinctive, consistent design language; rich but purposeful motion; fast, accessible pages; and no agent inventing styles page by page.

## Decision (proposed)
1. **Design tokens are the only source of visual values.** Colour, type, spacing, radius, motion durations and easing are defined once as typed tokens and emitted as CSS custom properties. Components may not use raw values.
2. **Styling uses CSS Modules on modern CSS** (cascade layers, nesting, container queries, `:has()`), not a utility framework. A distinctive design system is easier to protect when components consume named tokens than when ad-hoc utility classes multiply. This is a judgement call, revisited if it slows delivery.
3. **Motion is CSS-first, with progressive enhancement.**
   - Same-document View Transitions are Baseline across major browsers. Cross-document transitions are not yet available in Firefox, so they are an enhancement only.
   - CSS scroll-driven animations became Baseline in October 2026 (Firefox 159). They are used for scroll-linked reveals, never to take over scrolling.
   - Motion (motion.dev) is used only for component-level choreography that CSS cannot express. GSAP is not adopted initially.
   - Three motion tiers: full, reduced and none. `prefers-reduced-motion` is always respected.
   - **Motion baseline (ADR-0008 R11).** Content is visible without JavaScript and without animation. Design tokens and opacity or transform transitions come first. The Motion library is added only for a measured need.
4. **Fonts are self-hosted** (`next/font/local`), with no third-party font CDN, for privacy and performance. Every font licence is checked for web use.

## Consequences
- Agents receive a closed vocabulary (tokens and primitives), which reduces visual drift.
- There is a small up-front cost to build primitives before pages.

## Sources (checked 2026-12-10)
- Scroll-driven animations reach Baseline (Firefox 159): https://infoq.com/news/2026/12/firefox-159-scroll-animations
- Same-document View Transitions Baseline: https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- Cross-document view transitions status: https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions
