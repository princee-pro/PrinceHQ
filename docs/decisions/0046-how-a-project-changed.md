# ADR-0046: How a project changed

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-27 |
| Decider | The owner approved the idea on 23 December ("The slider of the two AXIIS generations, for any project"). Lead architect for the rest |
| Builds on | ADR-0013 (no project dates), ADR-0021 (rooms), ADR-0040 (parts) |

## Context
AXIIS shows its two generations in an exhibit that is written in code. The other projects changed as well, and their pages only said where they stand.

## Decisions
1. **A part of a page that he can write,** "How it changed", for any project, project page or page of his own. Not an exhibit in code.
2. **A score, not a list.** Steps are columns, parts of the system are rows, and a line shows when each came, changed and went. It answers a question a timeline does not: what is still there from the beginning?
3. **It is a table.** A screen reader hears "new", "there", "changed", "taken out". On a phone the numbers of the steps stand for their names.
4. **One step at a time,** with a slider, two buttons or the numbers of the table, and what came later grows faint. Without scripts every step is there, one below the other.
5. **It names its basis.** Without "What this is read from" the part is not shown, and it is refused when a part begins at a step that does not exist.
6. **No dates.** The order is told, as everywhere on project pages.

## Consequences
- One migration (`s21e_histories`), eighteen tables: three places a part can stand, with versions.
- 2 KB of script, loaded only where there is a history.
- RENZ, RealMall, the FX lab and PrinceHQ have one, read from their repositories and reports. AXIIS keeps its exhibit.
