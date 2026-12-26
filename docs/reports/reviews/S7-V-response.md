# S7-V: the architect's answer to each finding

| Field | Value |
| --- | --- |
| Date | 2026-12-26 |
| Review | [S7-V-review.md](S7-V-review.md), on commit `40ff6b0` |
| How | Each finding was reproduced on a production build with synthetic content, then judged, then changed. The decisions are in [ADR-0030](../../decisions/0030-after-the-independent-review.md) |

| # | Finding | Codex | Here | What was found, and what was done |
| --- | --- | --- | --- | --- |
| 1 | An invisible search dialog in the Control Room at 390 and 768 px | Blocks a launch | **Fix now** | Confirmed. The public site is not touched by it, so it would not block a launch, but on a phone the owner had no search. Moved to the header. Tested at three widths, from the button and the keyboard |
| 2 | Fields and buttons without a name | Blocks a launch | **Fix now, and larger than reported** | Confirmed on every form and every list, not on four screens: all lists to choose from, all dates, the formatted text, handles, menus, and the checkboxes of every table. Named. axe finds no serious or critical violation on the forms at 390, 768 and 1440 px |
| 3 | Edit forms wider than a phone | Blocks a launch | **Fix now** | Confirmed: 433, 400 and 421 px wide on a screen of 390. The line at the top held the whole title a second time |
| 4 | Pictures of private pages through Payload's media API | Should be fixed | **Fix now** | Confirmed on the admin address, never on the public one. Solved together with 7 by closing the whole API to visitors |
| 5 | A picture in a draft is broken in the preview | Should be fixed | **Fix now** | Confirmed. It would have been met with the first article that has a picture |
| 6 | The public search offers a withdrawn record until the server answers | Blocks a launch | **Fix now, not a blocker** | Confirmed, for as long as one answer takes, in a tab that had already read that text. Nobody learns anything new from it. But ADR-0008 promised otherwise and ADR-0027 claimed it was so, and a promise about withdrawal has to be true |
| 7 | A published page of a private project through the API | Should be fixed | **Fix now** | Confirmed on the admin address, never on the public one. See 4 |
| 8 | A previewed title in the browser's reading history | Blocks a launch | **Fix now, not a blocker** | Confirmed, and only in the owner's own browser on the admin address, which is another address than the public site. A preview is no longer remembered, and pages that are not published any more are forgotten |
| 9 | A preview opened by one account works for another | Should be fixed | **Closed as a precaution** | There is one account, and the Control Room refuses to create a second one; the review made its accounts directly in the database. A second owner could read the same drafts in the Control Room anyway. The grant now names its account, because it cost five lines |
| 10 | Restore changes the live site | Should be fixed | **Fix first, and worse than reported** | Confirmed. Our own test had the right title and checked the opposite. Reading Payload's code showed the worse case: an old *draft* of a page such as Contact or the homepage, brought back, takes the published page off the site. Both now stage a draft. This is the finding that could have hurt most |
| 11 | The comparison form cuts names, and says nothing about the same project twice | Should be fixed | **Fixed** | Confirmed. Two in a row on a tablet, and a sentence |
| 12 | "Went live lately" names private records | Could be better | **Fixed** | Confirmed. A number or a name in the Control Room has to mean what it says |

## Remarks beside the findings
- **The panel that only says "Opens".** Agreed: it is gone when no result has more to say.
- **The first paragraph of an article comes late on a phone.** Agreed: the drawing is a strip there now, on every page.
- **43 tabs to "Save Draft".** Ctrl S saves from anywhere in a form; Payload does not say so. It is said in the Control Room's search now.
- **12.7 seconds for the first overview.** The free database sleeps after five minutes and wakes in a few seconds, and the laptop starts the page cold. To be measured again on real hosting, where it matters.
- **Contrast axe could not decide.** Measured: the text was hidden, its place photographed, and its colour compared with the lightest and darkest point behind it, on 17 pages at 390 and 1440 px. One was wrong: the caption on the About page crossed a line of its drawing, 2.7 to 1 at that point. No caption stands on a drawing now, and a browser test looks at that. The lowest of the others is 6.8 to 1.
- **Screen reader.** Not tried with a real one yet; on the launch list.

## What the review could not check, and who does
Real hosting, a real phone, a second browser engine, the loss of a session after two hours: on the launch checklist (`docs/operations/launch.md`).
