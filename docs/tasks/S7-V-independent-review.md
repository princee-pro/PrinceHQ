# S7-V: independent review of the Control Room, the search and the reading pages

| Field | Value |
| --- | --- |
| Verifier | Codex, in a fresh session. You did not build this. Judge from the code and the running site, not from the ADRs' own claims |
| Branch / worktree | `task/S7-V` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\S7-V`, created by the owner's script from `main` |
| Data | The synthetic Neon `dev` branch only. Never the content branch. No record of the owner is read or copied |
| Heavy | Yes: one build and one server, on port **3200**. Nothing else runs on the laptop at the same time |
| Expected duration | 1.5 to 2.5 hours. The laptop must stay awake and online |
| Writes only | `docs/reports/reviews/S7-V-review.md`, and screenshots of synthetic content under `docs/reports/assets/S7-V/` |

## Read first
`AGENTS.md`, `docs/engineering/review-process.md`, ADR-0025 to ADR-0029, `docs/design/DESIGN.md` §4 and §9.1.

## Do
1. **Gates.** `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. Record the real output.
2. **Privacy. Try to break it.**
   - A visitor without a session on every `/api` route, on `/api/control/*`, `/search-index.json`, `/downloads`, `/media/<id>/<variant>`: unknown, private, draft and withdrawn records.
   - Values behind a switch that is off (contact address, booking link, confidential employer, a file not offered): ask Payload's API, GraphQL if it exists, and the page's HTML.
   - What `remembered` keeps: publish, withdraw and delete a record, and look at the search index, the menu and the pages at once and after 60 seconds.
   - A picture placed in a draft page, in a private page, and in a page that was made private: does the media route still give it?
   - The preview: a visitor with no session, with an old cookie, and with somebody else's.
3. **Do these jobs in a browser,** with a mouse and again with the keyboard alone, and write down where you hesitated: add a certificate; change a project, preview it, publish it; go back to its earlier version; find a record you only half remember; switch the email address off; as a visitor, check a claim about a project in two minutes; read an article with the largest text; compare two projects.
4. **Look** at 390, 768 and 1440 px, with reduced motion, with scripts off, and with the four settings of Reading comfort. axe on the pages that changed.
5. **Judge.** The five things you would change first, and why. What is on the screen without helping anybody. What you would remove.

## Report
Findings first, each with: severity (blocks a launch, should be fixed, could be better), how to see it, the file, and a proposal. Then what you checked and found sound. Then what you could not check. Do not fix anything.

## Do not
Change code. Read `owner-resources`, `content-workbench`, `secrets`, `backups` or any `.env` file's contents. Install anything global. Push to `main`.
