# F-V: two people look at the running site

| Field | Value |
| --- | --- |
| Reviewers | Claude Code **and** Codex, each in a fresh session, neither reading the other's report. Neither built the pages |
| When | Twice: a short round after F3, on the homepage, the library and one room; the full round as F8. Not before the architect asks the owner to start it |
| Data | The synthetic database only |
| Heavy | Yes: one build, one server, port **3200**. One reviewer after the other, never both at once |
| Expected duration | 1 to 2 hours for the short round, 3 to 4 for the full one. The laptop must stay awake |
| Writes only | `docs/reports/reviews/F-V-<reviewer>-<round>.md` and screenshots of synthetic content |

## The rule that matters
**You judge what is on the screen, not what the code or the documents say.** Read the pages first. Read `docs/design/DESIGN.md` §0 and `docs/design/design-loop.md` only after you have written your first impression down, and do not change that impression afterwards.

## Do, in this order
1. Build, start, and open the homepage at 1440 × 900. Give yourself ten seconds. Write: who is this, what does he do, what would you press.
2. The same on 390 × 844.
3. Walk as each of these and write where you hesitated: someone hiring, with one minute; an engineer who does not believe the first page; a researcher; a person on a slow phone; a person who uses only the keyboard.
4. **Touch everything that can be touched:** move the seam with a finger, a mouse and the arrow keys; open every part of an explorer; filter the library until nothing is left; open the menu and leave it with Escape; go back with the browser from a filtered list.
5. Photograph every kind of page at 320, 390, 768, 1440 and 1920 px, whole, and look at each photograph for a full minute. Look for: two pages that are the same page; text under 14 px; something empty without a reason; something large next to something tiny; a picture that says nothing; a word cut off; a line of three words alone.
6. With JavaScript off, with reduced motion, at 200 % zoom, and with the text size at its largest: is anything missing, covered or unreadable?
7. State: find one project that runs, one being built and one that is only a design, **without reading a sentence**. Then ask whether anything on the page claims more than its own words do.

## Score
The ten critics of `design-loop.md`, 0 to 4, each with one photograph as evidence. Then the five changes that would do most, in order.

## Report
Findings first: severity, page, width, photograph, what is wrong, what you would do. Then what is good enough to keep exactly as it is. Do not fix anything.

## Do not
Read the other reviewer's report. Change code. Read `owner-resources`, `content-workbench`, `secrets`, `backups` or any `.env` file. Install anything global. Push to `main`.
