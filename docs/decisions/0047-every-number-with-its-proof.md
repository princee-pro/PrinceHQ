# ADR-0047: Every number, with its proof

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-27 |
| Decider | The owner approved the idea on 23 December, and on 27 December asked for "connecting important numerical claims to their evidence". Lead architect for the rest |
| Builds on | ADR-0008 (public data), P2-01 (a number without a source is not shown) |

## Context
A number had to name a source, as text. A visitor could not tell whether the source is something he can open, when the number was true, or where the other numbers are.

## Decisions
1. **Three things for a number:** the document, the day it was counted, and an address where a visitor can check it. The last two may be empty.
2. **The page says which it is:** "You can check it", or "The document is private". A private document is named and never presented as proof a visitor has.
3. **One page collects them** (`/numbers`), from the same parts of the pages, so there is no second list. What the site can count itself it counts when the page is made, and links to the list it counted.
4. **Counted strictly.** A design study is not a project that exists, and neither is an initiative that is planned.
5. **The numbers that are missing stand there too,** with the reason: visitors, percentages of skill, results of the lab, findings of the research. The owner writes that list.
6. **The part "Numbers" looks the same everywhere,** a ledger whose amounts end on one line, and links to the page.

## Consequences
- Two fields for each number, one list under Page texts, one value more for the menu.
- A number inside a sentence is not collected. Website health already names figures without a source inside the parts.
