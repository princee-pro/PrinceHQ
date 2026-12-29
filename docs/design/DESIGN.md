# PrinceHQ design standard

**Status:** the standard for every public page (ADR-0050). It takes effect on `main` when the owner has approved the preview. The research section is in ADR-0051.
**Changes:** only through the lead architect, recorded at the end of this file.

## 1. What the site must do
A visitor should trust it. That comes from content that can be checked, a layout that shows it without effort, and words that say no more than is true.

It is not a gallery, a game, a landing page or a showcase of effects.

## 2. Colour
Four colours, and mixtures of them. `apps/web/src/styles/tokens.css` holds every value; no other file may contain one.

| Token | Value | Use |
| --- | --- | --- |
| `--ivory` | `#F3F0E8` | The page |
| `--beige` | `#E6DFCF` | Sets one part of a page apart |
| `--white` | `#FFFFFF` | Reading, tables, evidence, documents |
| `--ink` | `#0C0C0C` | Text, buttons, the header and the footer |
| `--ink-2`, `--ink-3` | near-black in ivory | Quieter words, 4.5:1 or more on every light ground |
| `--edge`, `--edge-strong` | near-black in ivory | Rules; the boundary of a control, 3:1 or more |

- No accent colour, no gradient, no colour for a project.
- Genuine photographs, certificates and screenshots keep their own colours.
- A page uses at most three grounds. A ground changes when the subject changes.

## 3. Type
IBM Plex Sans for the interface, headings and short text. IBM Plex Serif for long reading: publications and articles. IBM Plex Mono for code.

| Role | Size at 1366 px | Range |
| --- | --- | --- |
| The owner's name, homepage only | 54 px | 34–54 |
| Page title | 43 px | 30–44 |
| Section | 31 px | 24–31 |
| Name of a thing in a list | 22 px | 20–22 |
| Small heading | 18 px | |
| Lead paragraph | 20 px | 18–20 |
| Text | 17 px | |
| Tables, captions, lists | 15 px | |
| Labels | 14 px | never less |

- The base is the browser's own size. Nothing in the layout may depend on `zoom`, on a scaled wrapper or on the height of the window.
- A line of text has at most about 78 characters.
- Titles are sentence case. Numbers in a column are tabular.

## 4. Layout
- Page width 1200 px, gutters from 20 px. Sections 40 to 64 px apart; two on the same ground share that space.
- **The head of a page** is its title, one paragraph, and what can be done there. The first section begins on the first screen of a laptop.
- **A project page is documentation**: its pages and its sections on the left, the text on the right. On a phone the list is folded above the text.
- **A list of things is a table or ruled rows.** Cards only where a picture or a chart belongs to each entry.
- **On a phone** a table becomes rows with their labels, or scrolls inside its own frame. A chart has a second, narrow drawing with the same size of type.

The parts are in `src/components/kit`: `PageHead`, `PageSection`, `Rail`, `Facts`, `Status`, tables, buttons.

## 5. Evidence
- **Diagrams** are drawn from a project's own documents, say from which and when, and mark what is not built with a broken line and in words.
- **Charts** are drawn from rows of an experiment's output. Series differ by line, mark and name. The numbers stand under every chart as a table. Intervals are shown where there are any, and the caption says what they are.
- **Screenshots** are genuine, approved by the owner, and dated. Nothing is made up to look like one.
- **Status in words**: Publicly available, Release candidate, Working locally, In development, Research in progress, Proposed design.
- An invented example is called one, beside it.

## 6. Words
Plain and exact. A heading names its subject. No metaphor where a term exists, no slogan, no sentence whose only purpose is its rhythm. What is not finished is said once, where it matters.

## 7. Behaviour
- Complete server HTML; every page works without scripts (ADR-0010). Behaviour comes from `public/enhance/` through `data-` attributes, at most 25 KB compressed.
- One header, 60 px, that stays. Nothing else sticks except the list beside a long text. No heading lands behind it.
- Nothing moves for decoration. A short fade between pages can be switched off in the Control Room, and never runs for a visitor who asks for less motion.
- A visible focus ring, 2 px, on every control. Controls are at least 24 px, main ones 44.

## 8. Checked before anything is called done
| What | How |
| --- | --- |
| Colours, sizes, first screen, overflow at 320, 390, 768, 1366, 1440, 1920 and 2560 px, zoom 200 %, large text, missing pictures, long titles | `tests/browser/design-gate.spec.ts` |
| Every text pair | `tests/unit/contrast.test.ts` |
| How the pages look | Pictures of each kind of page compared with the last approved ones; and a person reading them at 100 % zoom |
| Accessibility rules that a program can check | `tests/browser/accessibility.spec.ts` (axe). It finds perhaps a third of what matters. A screen reader and a real phone are a separate step, and are reported separately |
| Weight | The budgets in the same file as the pictures; the measured numbers go into the report |

## 9. The Control Room
It keeps its own look and its own copy of the older tokens (`src/app/(payload)/tokens.css`). It is a workplace: ADR-0025 and ADR-0026 hold.

## 10. Changes to this standard
| Date | Change | By |
| --- | --- | --- |
| 2026-12-29 | Written anew after the owner rejected ADR-0049: four colours, ordinary sizes, evidence (ADR-0050, ADR-0051). Earlier versions are in the history of this file | Lead architect |
