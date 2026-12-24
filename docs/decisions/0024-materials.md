# ADR-0024: Material a visitor can take home

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-24 |
| Decider | The owner (24 December 2026: the notebook, the switch and the three checks); design by the lead architect |
| Builds on | ADR-0010 D9 (the media route), ADR-0021 (rooms), ADR-0022 (preview) |

## Context
The owner wants to offer a public version of a research notebook, and later a CV. A file is the easiest way to publish something by accident: it can be swapped, it can carry data nobody saw, and it stays on other people's computers.

## Decisions
1. **Two records.** A *file* is private and has no public read at all. A *material* is a public record like any other: what it is, its version, what is inside, what it is not, and its terms. A page presents the material with one block.
2. **The download is a switch of the owner's,** and it needs three answers first: privacy, licence, and whether it is fit to publish. Without all three the record cannot be published with the switch on.
3. **The checks belong to one exact file.** Ticking them stores the file's SHA-256 fingerprint. Choosing another file takes away the ticks and the download. A file record is never overwritten.
4. **Every download asks again.** `/downloads/<material>` reads the record on every request and sends the bytes only if their own fingerprint is the checked one. Switching it off works at once. Every refusal is the same 404. A download is never a preview.
5. **Only listed kinds of file** (notebook, PDF, ZIP, Markdown, text), always as an attachment, with a content type of ours.
6. **A material without a download is still worth a page.** The block says plainly that it is not offered.
7. **No file enters Git.** `apps/web/files/` is ignored; hosting will need storage for it, like the media (P1-04).
8. **References.** Research pages and materials offer a citation as text and as BibTeX. The year is the year the text last changed, or the version's. The address is `SITE_URL` once a domain exists; until then the reader's own.

## Not done
Counting downloads. It would need a store of visits, which the site does not keep.
