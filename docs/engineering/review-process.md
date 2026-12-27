# How PrinceHQ keeps improving

A feature that works and passes its tests is not finished; it is ready to be judged. This is the routine for judging it. It adds to `docs/design/design-loop.md`, which scores one slice while it is built.

## 1. Every wave reviews one area that was "done"

Each wave takes one area nobody asked about and answers eight questions about it, in the pull request, one line each:

1. What does it do now?
2. What should it do?
3. What is missing?
4. What can be simpler, or go?
5. What would make a visitor stay a minute longer?
6. What goes wrong with a slow line, a keyboard, a phone, an empty record?
7. What becomes of it with ten times the content?
8. Is what it gives worth what it costs to keep?

An answer leads to a change now, to a line in the tracker, or to "leave it". The areas, in turn: homepage, menu and search, projects and rooms, research, education and certificates, contact, writing, the Control Room, errors and empty places, print.

## 2. Look, do not assume

- **In a real browser,** at 320, 390, 768, 1440 and 1920 px, with the owner's own content on a private copy. Screenshots before and after, side by side, for every visible change.
- **By doing the job,** not by opening the page. The jobs: add a certificate; build a project page and preview it; publish a change; find a record; go back to an earlier version; change the homepage; answer a message; and as a visitor: check a claim in two minutes, download a file, find out what is finished.
- **At the size of three years from now.** `pnpm seed`, then `pnpm --filter web seed:grow`, adds about 1,100 invented records to a synthetic database. It refuses any other.
- **By somebody else.** Once per wave Codex reviews the running site against a written task, without seeing the reasoning here. It reports; the architect decides.

## 3. What the site watches by itself

The checks under Website health in the Control Room (ADR-0025) run over the real content whenever the owner looks. A problem found by hand twice becomes a check there or a test here.

## 4. Measured at size: 25 December 2026

Production build on the build machine, database beside it. 149 projects, 423 project pages, 163 articles, 200 certificates and courses.

| Page | Time | Verdict |
| --- | --- | --- |
| Control Room, overview with every check | 0.65 s | Fine |
| Control Room, workspace with 801 records | 0.28 s | Fine: shows 100, finds in all |
| Control Room, index for the search | 0.25 s, 248 KB | Fine |
| Public pages, from the cache | 5 to 20 ms | Fine |
| Public search page | 1.5 s, now 0.13 s | Was too slow: it read everything for each question. Kept until something is published (ADR-0027) |
| Public search index | 0.65 s and 456 KB, now 0.02 s, and nothing sent when unchanged | Same |
| Projects, Credentials | 20,000 px and more, now folded after twelve | The rest of a long list is one press away, in the page |
| The menu | listed every project | At most eight in a group, then “All 47” |
| Writing | 30,000 px tall | Open: the page is redrawn with its first articles |

## 5. Areas reviewed

| Wave | Area | What it changed |
| --- | --- | --- |
| S7-A, S7-B | Control Room | ADR-0025, ADR-0026 |
| S7-C | Search | ADR-0027 |
| S7-D | Writing, and the page about the site | The last two pages of the first design are gone; a picture in a page is shown at last; ADR-0028 |
| S7-E | Helping while a record is written | ADR-0029 |
| S7-V, S8-A | Control Room, search and reading, by Codex and then by the architect | Twelve findings, all but one real, two worse than reported: `reports/reviews/S7-V-response.md`, ADR-0030 |
| S8-B | Programme pages, and where a skill is said to be used | ADR-0031 |
| S8-C | What the site tells other machines, and the mark | ADR-0032 |
| S8-D | The way to the live site: what its database login sees, files, publishing | ADR-0033, `docs/operations/launch.md` |
| S8-E | A backup, and what comes back from it | `docs/operations/recovery.md` |
| S9-A | Editing: the real page beside its form | ADR-0034 |
| S9-B | Pages the owner makes, all pages as a tree, and what the menu hid | ADR-0035 |
| S9-C | Skills over time, looked at with the real content and kept back | ADR-0036 |
| S20-A, S20-B | Certificates as something to explore, and a way through the site for a visitor in a hurry | ADR-0037, ADR-0038 |
| S20-C | Where the dates of a skill come from, and what only the owner can say | ADR-0039 |
| S20-D | The visual editor after a day of use: order, reuse, going back. Found on the way: "Publish changes" stayed grey after the page beside the form had kept a draft | ADR-0040, ADR-0041 |
| S20-E | Every public page beside every other, at one tenth of its size: three read as long lists, and all parts stood the same way. The portrait stood on About against the owner's rule of 24 December | Skills, Experience and Things to try redrawn, looks for the parts, the portrait on the homepage only |
| S21-A, S21-E | What a skill, a project and a number say about themselves. The numbers of the site had no page, and a history existed for AXIIS only | ADR-0042, ADR-0046, ADR-0047 |
| S21-B to S21-D | What the owner still did by hand: confirming, the same change in many records, the words of a shared link | ADR-0043 to ADR-0045 |
| S21-F | Every link to a part of a page, 700 of them on 159 pages, at two sizes: no heading was hidden. On a phone a course inside a programme opened out of sight | `library.js`, `frame.spec.ts` |
| S21-G | What the versions really keep. Twenty of them, most of them drafts: what visitors read a month ago was being lost | ADR-0048 |
