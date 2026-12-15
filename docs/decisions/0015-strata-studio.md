# ADR-0015: Strata / Studio, and progressive enhancement on public pages

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-15 |
| Decider | The owner (formal frontend redesign directive, 15 December 2026); technical decisions by the lead architect |
| Supersedes | The visual direction of P2-01 (the museum) and P2-04 (Strata II). Amends ADR-0010 D3. |

## Requirement
The owner revised the visual and interaction direction. The site must feel like a premium technology product, an editorial engineering publication and a research portfolio, not a museum. The owner asked for a coordinated set of interactions:
- magnetic actions, spotlight, tilt, a custom cursor;
- scroll reveals, a frosted sticky header, dropdowns;
- smooth anchors, back-to-top, page transitions;
- a Ctrl/Cmd+K search palette and an assistant launcher.

The owner also asked for a persistent design standard. ADR-0010 D3 says that no public feature needing client JavaScript ships before hydration returns in P1-04.

## Options
1. **Wait for P1-04** and ship the redesign without interaction. This contradicts the owner's directive.
2. **Turn on hydration now with a nonce CSP.** This makes every public page dynamic (no static regeneration), adds a database read to every request, and brings P1-04's work forward without its hosting decision.
3. **Progressive enhancement through one first-party external script (chosen).** The CSP stays exactly as it is (`script-src 'self'`); an external file from the site's own origin is already allowed. No inline script, no hydration, no React on the client.

## Decision
- **Direction.** Strata / Studio is the controlling direction. `docs/design/DESIGN.md` is its persistent standard. `docs/design/design-loop.md` sets the review rubric. `docs/design/gap-matrix.md` sets the plan: waves S1 to S4.
- **Public pages:**
  - stay complete server HTML;
  - may load one first-party enhancement module as an external script, at most 25 KB compressed;
  - must work without that module.
- **Amendment to ADR-0010 D3.** Features that need client JavaScript may ship when they have a server fallback: the search palette falls back to `/ask`, menus to `<details>`. Hydration still waits for P1-04.
- **Page transitions** use cross-document View Transitions in CSS.
- **No animation library** (GSAP, Motion, Lenis or others) without a new ADR that shows a need the platform cannot meet. The tool research of task D0 informs that decision.
- **P2-04 (Strata II)** is superseded. Its branch is kept as `archive/P2-04-strata-ii`. Its token architecture, contrast test and smoke checks may be reused.

## Trade-offs
- Effects are written as small, plain controllers instead of React components. This means more care with listeners and cleanup, but no runtime, no hydration cost, and a strong INP.
- Without client-side routing, each navigation is a full page load. View Transitions make it feel continuous, and server HTML keeps it fast.

## Reversibility
High. When P1-04 brings hydration, the controllers can be wrapped as client components or kept as they are.

## Cost
$0. No new service or dependency.

## Consequences
- **Wave 9** runs two tasks in parallel: D0 (research by Codex, read-only) and S1 (the design system and homepage slice by Claude Code). S1-V (independent design and privacy review by Codex) follows S1.
- **Owner review.** The owner sees screenshots of the S1 slice before S2 rolls the system out across every page.
