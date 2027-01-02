# ADR-0049: Both sides, one drawing hand, and a state you can see

| Field | Value |
| --- | --- |
| Status | **To be replaced by ADR-0050** when the owner approves its preview. He rejected this direction on 29 December 2026, after seeing wave 22 on his laptop |
| Date | 2026-12-27 |
| Decider | The owner asked for "a dedicated frontend phase" and gave the lead architect permission for "significant improvements" that keep "our existing colour direction". Lead architect for the direction |
| Replaces | ADR-0017 (the reference `home.html` is no longer binding), and the parts of ADR-0015, 0019 and 0020 about how pages look |
| Keeps | ADR-0023 (lean pages), ADR-0025 and 0034 (the Control Room edits everything), the contrast rules, server HTML, no inline script or style |

## Context
The design inventory (`docs/design/inventory-2026-12-27.md`) found one page design used 160 times: large headings, 13 px rows, faint line drawings, and the state of each project in grey sentences. The engineering behind the site is better than the site looks.

## The idea
**Everything has two sides: what it does, and how it is made.** That is what the site is about, for the person and for each project. So the design has one gesture and one hand.

## Decisions
1. **The seam.** A brass line that can be moved, with the finished thing on one side and its construction on the other. It is used where both sides are worth seeing, and nowhere else: his portrait and its engraving on the homepage; the first AXIIS and the rebuild in its room. It is a range input, so it works with a finger, a mouse and the arrow keys. Without JavaScript both halves are simply there.
2. **One drawing hand.** Every project is an object, drawn as a solid in the architect's 30/60 axonometric, with a light, a shadow and engraved lines. One small engine makes them all (`apps/web/src/drawing/`), so they belong together. No stock pictures, no generated images.
3. **State is drawn, not explained.** Solid: it is built and runs. Half solid, half outline: it is being built. Outline: a design on paper. The sentence is still there, once, short. A visitor who sees no colour or no picture reads the same words.
4. **Surfaces have weight.** Charcoal, ivory and brass stay. Stone and solid brass join them as grounds, AXIIS gets the navy and blue of its real interface instead of violet, and each project has its own ground colour. A page changes its ground when the subject changes.
5. **Type has a middle.** Mona Sans takes the place of Geist for headings and interface: more character at large sizes, and one file of 40 KB for every weight instead of 69. Newsreader stays for reading. Body text is 18 px; nothing a visitor reads is under 14 px. Nine sizes, and no others.
6. **A kind of page has its own form.** The homepage, a flagship room, the library, a skill, a certificate, a school and an essay are different things to read, so they are composed differently. They share the frame, the type, the hand and the state, not the layout.
7. **The two flagships are places.** AXIIS and FXIL each have their own opening, navigation, colours and explorers. Conceptual pictures say that they are. No curve that can be read as a return, no made-up measurement, ever.
8. **He can arrange it.** What a page shows, its order, its ground, its drawing and its words are fields in the Control Room. A part of the public site that needs a programmer to change is not finished.
9. **Motion answers a hand.** Drag the seam, open a part, follow a request. One thing moves by itself, the sphere of AXIIS, one turn in two minutes, and it stops for reduced motion. No entrances on scroll.

## How it stays light
- A drawing is an SVG file at `/drawings/<object>-<state>-<ground>.svg`, made from its name alone by the server, drawn once and kept by the browser for a year. Its address carries the edition of the hand. It is loaded when it comes near. Only a drawing a visitor can operate stands in the page itself.
- The engraving of the portrait is made once, by hand, outside the repository, and uploaded in the Control Room like any picture. It never enters Git, because the portrait does not.
- Budgets of ADR-0023 stand. The homepage may weigh more than a text page, and is measured by itself.

## Not chosen
- **WebGL or a 3D library.** Megabytes, battery and a blank square on an old phone, to show what forty lines of geometry show.
- **Generated pictures of the projects.** They would look like every other site, and they would be invented.
- **A dark site with one glowing accent**, or a grid of rounded cards. Both are what a visitor has seen ten times this week.
- **Keeping the violet for AXIIS.** It never matched the program.

## Consequences
- Pages not yet redesigned take the new type and colours at once and keep their old composition until their milestone. For some waves the site has two qualities. That is visible, and written on the roadmap.
- `ProjectFigure`, the small line drawings, stays only on share cards and on the pages inside a project until milestone F3 is over.
- A test draws every object in every state and compares the sum of them all with the one written down for this edition, so an engine change cannot alter a picture unseen.
- The addresses the library had for its kinds of project (`?kind=`) are gone; it is chosen by field and state now.
