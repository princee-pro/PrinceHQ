# S20-V: independent review of what waves 18 to 21 added

| Field | Value |
| --- | --- |
| Verifier | Codex, in a fresh session. You did not build this. Judge from the code and the running site, not from the ADRs' own claims |
| When | At the end of stage 2, before the site is hosted for its evaluation. Not before the architect asks the owner to start it |
| Branch / worktree | `task/S20-V` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\S20-V`, from `main` |
| Data | The synthetic Neon `dev` branch only. Never the content branch |
| Heavy | Yes: one build and one server, on port **3200** |
| Expected duration | 3 to 4 hours. The laptop must stay awake and online |
| Writes only | `docs/reports/reviews/S20-V-review.md`, and screenshots of synthetic content under `docs/reports/assets/S20-V/` |

## Read first
`AGENTS.md`, `docs/engineering/review-process.md`, ADR-0033 to ADR-0048.

## Do
1. **Gates.** Install, typecheck, lint, test, build. Record the real output.
2. **What writes.** Every server action of `src/admin/`: `confirm-store.ts`, `prepared-store.ts`, `many-store.ts`, `shares-store.ts`, `chronicle-store.ts` and `outside.ts`, and the API of `templates`: without a session, with an expired one, with values the page never sends. Can any of them publish? Can one lose words that were in a draft? Two windows on the same record: which one wins, and does the owner learn of it?
3. **Words of a template.** Try to get one onto the public site: the form, the queue, the API, many records at once, a restore of an earlier version, the content script.
4. **The frame beside the form.** Try to put the site in a frame from another address, and to read the owner's preview without his cookie.
5. **Links to other sites.** Try to make the check ask a machine on the owner's own network: by address, by name, by a redirect.
6. **The live login.** Read `src/live/views.ts` and ask the database itself, as `phq_live`, for a template, a draft, a private skill, the owner's notes, what he confirmed, a change to many records, and anything from `chronicle`.
   Then withdraw a record as the owner, and look for its words as a visitor: the page, the search, the feed, the sitemap, the share card, every API address, the source of every page.
7. **Do these jobs,** with a mouse and with the keyboard alone: confirm the skills of three records; make a page from a template and publish it; move a part, take one away, go back; find what a certificate is used for; take a tour, leave it and come back; change ten records at once, and take it back; bring back what a page said last week.
8. **Judge.** The five things you would change first. What is on the screen without helping anybody.

## Report
Findings first, each with: severity, how to see it, the file, and a proposal. Then what you checked and found sound. Then what you could not check. Do not fix anything.

## Do not
Change code. Read `owner-resources`, `content-workbench`, `secrets`, `backups` or any `.env` file's contents. Install anything global. Push to `main`.
