# ADR-0037: The credential library

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect, within the owner's brief of 26 December ("an elegant, interactive credential library", not "another collection of cards") |
| Builds on | ADR-0015 (enhancement layer), ADR-0031 (a design uses nothing yet), ADR-0036 (true parts can add up to a wrong picture) |

## Context
Credentials listed 27 entries one under the other, and Education listed most of them again. The certificates, sixteen real pictures, were two clicks away and hardly visible.

## Options
| Option | For | Against |
| --- | --- | --- |
| A wall of pictures | Quick to make | Fifteen certificates of one issuer look the same from afar. A wall shows that there are many, and nothing else |
| Cards with filters | Familiar | What the owner asked not to get, and filters hide more than they show |
| **An index beside one large certificate** | The way a reading room works: arrange the catalogue, take one sheet out, look at it closely | More code, and a small script |

## Decisions
1. **One list, six arrangements:** programme, institution, subject, skill, date, proof (`src/content/library.ts`, pure and tested). An arrangement that would have one group is left out.
2. **Proof is something to look for.** Filled sheets have a certificate behind them, hollow ones do not yet. Eleven of the 27 are hollow today, and the page says so. Nothing is made up to fill them.
3. **One certificate at a time, large,** with a glass that doubles what is under the pointer, the full size one press away, the issuer's own page, what the course covered, and where each skill was put to work: roles and built projects.
4. **A skill that no record puts to work is listed under "It also taught".** The first version said "in none of my built projects yet". That is a claim, and the records are not complete enough to make it.
5. **Time as a drawing.** Each course is a sheet on the day it was completed. A course without a day lies hollow within the months of its programme.
6. **The address keeps the state** (`/credentials?by=skill#c-14`), so one certificate can be sent to somebody. Without scripts the index stands by programme and a link opens its certificate (`:target`). On a phone it opens under its row.
7. **Education shows schools as spreads with their subjects,** and names each programme once. The courses are in the library only. The page is 40 percent shorter.

## Consequences
- 7 KB of script more, loaded on this page only. No new library.
- The public policy forbids inline styles, so the line of time is an SVG with attributes, like the other maps.
