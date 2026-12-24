# ADR-0021: A project can be a room of its own, with exhibits a visitor can work

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-24 |
| Decider | The owner (direction of 24 December 2026); details by the lead architect |
| Builds on | ADR-0015 (enhancement layer), ADR-0019 (honest states), ADR-0020 (second level of navigation, openings, search) |

## Context
The two flagships and the DHS research each had one page. An architecture, a method, its limits, its decisions and its present state do not fit on one page, and a reader who wants one of them should be able to go straight to it. The owner asked for flagships that feel like their own small site, and for ideas that are shown and tried instead of described.

## Decisions
1. **Room pages are records.** The collection `rooms` holds the pages of a project: `/projects/<project>/<page>`. The owner adds, renames, orders, hides and withdraws them in the Control Room. A project with one public page gets tabs, doors on its first page, links on the Projects and Research pages, and search entries by itself.
2. **A room cannot outlive its project.** A page is public only while it is published and public itself, and its project is too. The public-data module checks both.
3. **Four blocks for explaining.**
   - `layers`: a part in one plain sentence, the technical version folded under "For engineers", its state, and what it refuses to do.
   - `decisions`: the question, what was chosen, what else was possible, why, and the price.
   - `table`: written as plain text, one row per line.
   - `standings`: parts grouped by state.
4. **Five states, always in words and a sign:** works, in development, experimental, planned, ruled out. Never colour alone.
5. **Exhibits a visitor can work.** Ten to begin with, each teaching one idea. Rules:
   - It says what it is made of, on the exhibit, before anyone touches it: invented data, an illustration of a design, or a rule of the real system.
   - No market data, no survey data, no record of a person, no result of a project.
   - The point is in the words. The drawing is skipped by assistive technology, and one sentence says what just happened.
   - It works by keyboard. Choices and check boxes work without scripts (`:has()`); a control that needs a script is not offered without one.
   - Server and browser use the same mathematics (`public/enhance/models.js`), with a fixed seed. The first state is complete HTML.
6. **Loaded only where needed.** `labs.js` and `models.js` are fetched on a page that has an exhibit. They do not count against the budget of the other pages.
7. **Identities.** AXIIS (night violet) and FXIL (olive and brass) keep their own colours inside their own pages only, by redefining the palette's tokens on the article. Type, space, components and behaviour stay the site's. The header and the footer keep the site's colours.
8. **Each page opens with its own drawing,** chosen by the owner from a list. Its caption names a bright line, never a colour, because the colour depends on the room.
9. **What a room may say.** Architecture, decisions, limits, states and mistakes, in plain words. Never: private source code, credentials, data vendors, licensed data, internal names, private specifications, or a result that has not been earned. A project still shows no dates (ADR-0019): a log keeps its order and not its days.

## What stays in code
The exhibits themselves, the mathematics, the drawings and the two identities. The owner decides which exhibit stands where and what surrounds it. An exhibit whose numbers could be typed in would no longer be tested.

## Consequences
- One migration adds the collection, the new block tables and three columns. Nothing existing changes.
- A new exhibit needs a component, a script if it moves, its name in `EXHIBIT_NAMES`, and it is then covered by the shared tests.
- The seed holds one room with every exhibit and every new block, so the browser checks see them all.
