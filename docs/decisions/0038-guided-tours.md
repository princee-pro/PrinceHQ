# ADR-0038: Guided tours

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect. The owner approved the idea on 20 December, and on 26 December asked for more than "three collections of links" |
| Builds on | ADR-0015 (enhancement layer), ADR-0025 (Control Room), ADR-0035 (pages of his own) |

## Context
A recruiter has five minutes, a professor has a different question, and both meet the same menu. The ideas "Recruiter mode" and "A route made for you" asked for the same thing in two other ways.

## Decisions
1. **A tour is a visitor's question and the places that answer it** (`src/collections/Tours.ts`). Each stop is a page, a part of it if needed, and one or two sentences on what to look at there. The name of a tour is the visitor's own sentence: "I am hiring."
2. **It goes along.** After the start a line at the foot of the window says what to look at, marks the part, and leads on. A visitor who wanders off keeps the whole site: the line gets short and says where the tour waits. "Leave" ends it. A page without a tour gets nothing but one hidden element.
3. **Two lengths.** A stop can belong to the short way. The page of the tour names the minutes of both.
4. **It ends honestly:** with a next step, and with what the tour does not show.
5. **Nothing is remembered about the visitor.** The tour lives in the tab (`sessionStorage`), and nothing is sent. Closing the tab ends it.
6. **It never leads nowhere.** A stop whose page is private or gone is left out for visitors, and Website health names it to the owner. The other way round, a stop on a page that is still a draft appears by itself when the page is published.
7. **The owner arranges all of it.** He chooses a page by its name and a part by its heading, read from the page itself, so nothing is typed. An address outside the site is refused by the server.
8. **On the homepage the doors are sentences** that run on like a paragraph, not five cards. The question of the one that is meant stands below them.

## Consequences
- One migration (`s20b_tours`): new tables, and one value more in two lists.
- 5 KB of script, loaded only on the page of a tour and while one is under way.
- "Recruiter mode" and "A route made for you" are part of this and are not built apart.
