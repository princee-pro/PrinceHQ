# ADR-0020: Plain names, two levels of navigation, one map of connections, one search

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-24 |
| Decider | The owner (direction of 24 December 2026); details by the lead architect |
| Amends | ADR-0013 and ADR-0018 on how a period is shown; ADR-0015 on the parts of the enhancement layer |

## Context
The site had grown past its navigation. "Record" and "Archive" meant something to us and nothing to a first-time visitor. Inner pages had no second level of navigation. Every page opened on the same empty dark field. The search was a list. The learning map showed connections on one page only.

## Decisions
1. **Names.** Pages are named in the words a visitor would use, in the address too: `/experience`, `/credentials`, `/contact`, `/search`. New: `/research`. The old addresses redirect permanently and keep their query.
2. **First level.** The header lists the main pages. A label is always a link. A page with more under it has an arrow beside the label, which opens a panel: a `<details>`, so it works without scripts. With scripts it also opens under a resting mouse. The panels are built from published records.
3. **Second level.** `SectionTabs` stays under the header. On a long page it lists the parts and marks the one being read. In a room it lists the pages of the room. Every heading links to itself, so a part can be shared.
4. **Way back.** `Breadcrumb` names the pages above the current one. The current page is its own heading and is not repeated.
5. **Openings.** Every main page opens with a drawing made from its own records, or from the mathematics of its subject, with one line saying what it shows. No stock art, no random decoration. The portrait stays on the homepage only. The owner can switch a drawing off for a page.
6. **Connections.** One layout, `buildLearningMap`, draws the whole map and the neighbourhood of any record: courses, skills, and where they are used. A connection exists because the owner linked two records. Nothing is guessed. In the big map a visitor can hold entries, search, filter and fold; the address keeps what is held.
7. **Project drawings.** Each drawing is divided into numbered parts, and a project's page explains them. HTML and CSS only.
8. **Search.** One ranking (`public/enhance/search.js`) serves the palette and the search page. It knows words with the same meaning, forgives one slip, marks what matched, and says so when no page has every word. The index is built from the public-data module on every request: publishing a record adds it, withdrawing removes it. No AI model and no outside service.
9. **On the visitor's device.** The last pages read and the map's held entries stay in the visitor's browser. Nothing is sent.
10. **Periods.** A school's end may be known only by its year, or not settled at all. The site then shows what is known ("From January 2018") and draws the rest dashed. The doubtful date stays in the Control Room.
11. **The CV is a selection.** A school can be on the site and not on the CV page (`showOnCv`).
12. **In the Control Room.** The Navigation global holds names, order, suggested searches and the owner's own synonyms. Every record has optional search words. A project has its next reading and the words for its drawing.

## What stays in code
Routes, the list of pages that can be in the header, the drawings and the ranking. They are part of the platform: a wrong value there would break the site, not change it.

## Consequences
- The enhancement layer is five small modules, about 17 KB compressed, inside its 25 KB budget. Exhibits a visitor can work load separately, only on their page.
- `public/figures/*.svg` are generated from the drawing component; a test fails when they differ.
