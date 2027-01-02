# ADR-0050: Four colours, ordinary sizes, and evidence instead of illustration

| Field | Value |
| --- | --- |
| Status | **Proposed.** Built as working pages on the branch `design/professional`. It becomes Accepted when the owner approves the preview |
| Date | 2026-12-29 |
| Decider | The owner rejected the look of wave 22 and named the four colours, the sizes and the things that have to go. Lead architect for the system that follows from it |
| Replaces | ADR-0049 completely, and the sections of `docs/design/DESIGN.md` that came from it |
| Keeps | ADR-0010 and ADR-0023 (server HTML, lean pages, no inline script or style), ADR-0015 (the enhancement layer), ADR-0025 and ADR-0034 (the Control Room edits everything), ADR-0028 (reading comfort) |

## Context
At 100 % zoom on a laptop of 1366 px the site of wave 22 showed a page title of 101 to 205 px, sixty to eighty words on a screen, and the second heading only after one or two screens. Drawn objects stood where a visitor expected evidence. The measurements are in `docs/design/diagnosis-2026-12-29.md`. The cause was not a detail: sizes depended on the width of the window, most pages opened with a stage, and every project had its own colour.

## Decisions
1. **Four colours.** Warm ivory `#F3F0E8`, warm beige `#E6DFCF`, white `#FFFFFF` and near-black `#0C0C0C`. Everything else is one of them mixed into another. No accent colour, no gradient, no colour for a project. Photographs, certificates and screenshots keep theirs.
2. **Ordinary sizes, fixed.** The browser's own 16 px is the base, so a visitor's setting and zoom work. Page titles are 30 to 44 px, the owner's name on the homepage 34 to 54, sections 24 to 31, text 17, labels never under 14.
3. **One family.** IBM Plex Sans for everything on the interface, because capital I, small l and 1 can be told apart in it. IBM Plex Serif only for long reading. IBM Plex Mono for code.
4. **The first screen has content.** A page opens with its title, one paragraph and what a visitor can do. The first section begins on the first screen of a laptop.
5. **Evidence instead of illustration.** Technical diagrams drawn from a project's own documents, charts from an experiment's own output, tables, documents and approved screenshots. The drawn objects, the sphere, the engraving, the openings with line art and the reconstructed console are gone. A design that is not built says so in words.
6. **State in words.** Publicly available, Release candidate, Working locally, In development, Research in progress, Proposed design. No squares, no half-filled shapes. A chart tells its lines apart by pattern, mark and name.
7. **A project page is documentation.** Its pages and its sections stand in a list on the left. The same frame for every project; the content differs because the projects differ.
8. **Nothing moves for decoration.** The ring cursor, the tilt, the spotlight, the magnetic buttons, the drift and the entrances on scroll are removed, and a quarter of the main script with them. Movement answers an action.
9. **Plain names.** A page is called Evaluation, not "Fool the lab".

## How the change stays reversible
- It is a branch. `main`, the owner's database and his running site stay as they are until he approves.
- The schema only gains fields and tables. Fields of the older designs stay stored and are hidden in the Control Room.
- Older names of colours and sizes still exist and point at the new values (block 7 of `tokens.css`). That is how pages which are not rebuilt yet already carry the system.
- The Control Room keeps its look: it has its own copy of the older tokens.

## Checked by
`tests/unit/contrast.test.ts` (the four colours, no other hue, every text pair), `tests/browser/design-gate.spec.ts` (what the pages really show, at seven sizes), and pictures of every kind of page that are compared with the last approved ones.

## Not chosen
- **A dark theme.** The owner asked for these four colours; a second set would double every check for little use.
- **Cards with shadows and round corners.** Rules and tables show more in less space.
- **A lighter version of ADR-0049.** The metaphors were the problem, and they were in the structure.
