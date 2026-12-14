# P2-03 report: the Control Room, and a Record without dates

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code, Claude Opus 5.5 |
| Phase | T2, Experience |
| Date | 2026-12-14 |
| Starting state | `task/P2-03-control-room` from `main` at `0c8c9b8` |
| Ending state | `task/P2-03-control-room`; the last commit is the one that adds this report. Before it: `1d5c9b0`, `af0cfc5`, `45ac230`, `027a298`, `6d1f25d`. Not merged, not pushed. |
| Overall status | **Implemented.** Every gate ran and passed on the final code: typecheck, lint (0 errors), `pnpm test` (229 of 229), build, the smoke test on port 3100 (204 of 204) and the screenshots. Independent verification is still open. |

## Summary

- **The Control Room.** Payload's admin is restyled in Strata without forking a component: `src/app/(payload)/custom.scss`, imported by the `(payload)` layout with the public site's self-hosted fonts and tokens, overrides Payload's CSS variables (dark only). It has a typographic mark (Logo with "Control Room · Private", Icon), a local monogram avatar, the title suffix " · PrinceHQ Control Room" and a shared `public/favicon.svg`.
- **Navigation** in six groups, in the order the task gives, with a one-line description on every collection and global.
- **A dashboard** that reads as the logged-in user: drafts and private records per collection and global, unhandled inquiries and the latest five, each wing's published public count with a link, and four quick actions. Inquiries gain an owner-only `handled` checkbox.
- **A review queue** at `/admin/review` lists every document whose latest version is a draft, with Publish and Publish as public, per row or for a selection. One server action does the work. `publishFromQueue` authenticates the request headers, accepts only items in that user's queue, writes with `overrideAccess: false` and reports each item.
- **View on site** appears on the edit view of a published, public record that has a page.
- **No dates for education, work and projects (ADR-0013).**
  - Public-data no longer selects the period fields.
  - The Record has four sections (Formation, Practice, Credentials, Works), ordered by a new `order` field, with credentials grouped by programme, then by completion date.
  - `/cv` follows the same rule.
  - Timeline blocks no longer show their dates (see "Decisions").
- **Content model:**
  - Education gains the status "Attended".
  - Skills gain `kind` (skill or tool), and `/about` gains "Skills and tools".
  - Migration `p2_03_control_room` is additive.
- **`pnpm seed`** refuses a database with non-synthetic content.
- **Docs:** `local-development.md` documents the `dev` and `content` branches.
- **Exhibits** take `headingLevel`.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| §0 Records first commit | Met | `6d1f25d`: ADR-0013, task files, `docs/README.md`, status rows |
| §1.1 Look: Strata on Payload's variables, same fonts, dark by default, no forked components | Met | `src/app/(payload)/custom.scss`, `src/app/(payload)/layout.tsx` (`htmlProps` with the next/font variables, `tokens.css`), `admin.theme: 'dark'` in `src/payload.config.ts`; screenshots `admin-*.png` |
| §1.1 Logo and Icon: typographic, no image files | Met | `src/admin/components/Mark.tsx`; `admin-login.png`, `admin-dashboard.png` |
| §1.1 `admin.meta`: title suffix and the public favicon | Met | `meta.titleSuffix`, `meta.icons` → `/favicon.svg`; the public layout's metadata uses the same file. The anonymous `/admin/review` response carries the title "Review queue  · PrinceHQ Control Room" |
| §1.1 Login: the mark and "Control Room · Private" | Met | `admin-login.png` |
| §1.1 Avatar: local monogram, no external host | Met | `src/admin/components/Avatar.tsx`; the "S" in the top right of `admin-dashboard.png` |
| §1.2 Nav groups in order, one-line descriptions | Met, with a known limitation | `admin-navigation.png` shows Museum, Exhibits, Record, Correspondence, Archive, System with the listed entries. Museum is moved first with CSS `order` (see "Known limitations"). Descriptions: `admin.description` on every collection and global |
| §1.3 Dashboard: four panels, server components, user's access | Met | `src/admin/components/Dashboard.tsx` (every read `user`, `overrideAccess: false`); `admin-dashboard.png` |
| §1.3 Inquiries `handled`, owner-only | Met | `src/collections/Inquiries.ts` (field access `fieldIsLoggedIn`); the migration adds `handled boolean DEFAULT false` |
| §1.4 Review queue lists the latest drafts of the named collections and globals | Met | `src/admin/review.ts`; `review.int.test.ts` "lists every document whose latest version is a draft, and nothing published"; `admin-review.png` |
| §1.4 Publish / Publish as public, per row and for a selection; globals only Publish | Met | `src/admin/components/ReviewForm.tsx`; tests "Publish changes only the selected record…", "Publish as public sets visibility public…", "a global publishes with Publish… and refuses Publish as public" |
| §1.4 Server actions only; `payload.auth` with the request headers; `overrideAccess: false`; only the listed slugs and the ids shown; never Users, Media, Inquiries; exact report | Met | `src/admin/review-actions.ts` → `publishFromQueue`; tests "refuses an unauthenticated call and changes nothing", "never touches Users, Media, Inquiries or an id that is not in the queue", "reports each item of a mixed selection" |
| §1.4 Integration tests (the four named cases) | Met | `tests/integration/review.int.test.ts`: 9 tests |
| §1.5 View on site, only for published public records, with the four path rules | Met | `src/admin/site-path.ts`, `src/admin/components/ViewOnSite.tsx`; `tests/unit/site-path.test.ts`; the button in `admin-project-edit.png` |
| §2 No public output contains a period of education, work or projects | Met | Public-data selects no period field (`values.ts`, `record.ts`, `projects.ts`); `dates.int.test.ts`; smoke: 30 pages checked, "shows no education, work or project date" passes on each, including `/`, `/cv`, `/ask?q=demo`, `/record/demo-school` and every seeded `/work/` page. There is no JSON-LD in the app |
| §2 Credential completion and note publication dates still shown | Met | `dates.int.test.ts` asserts both; `public-record-desktop.png` shows "Completed June 2024" |
| §2 The Record's four sections, lane filters, `order`, credentials by programme then completion | Met | `src/app/(frontend)/record/page.tsx`, `src/content/record.ts`; unit tests "record ordering"; smoke "/record has the … section" (4) and "/record has no year bands, zoom or from/to selects"; `public-record-*.png` |
| §2 `/cv` follows the rule | Met | `src/app/(frontend)/cv/page.tsx`; smoke "GET /cv shows no education, work or project date" |
| §2 The seed keeps its dates | Met | `src/seed/index.ts` keeps every date; the smoke checks look for those dates |
| §3 Education "attended", Skills `kind`, Inquiries `handled`, `order` on three collections | Met | The collections; `src/payload-types.ts` regenerated |
| §3 `/about` "Skills and tools" | Met | `src/app/(frontend)/about/page.tsx`; `public-about-*.png` |
| §3 Migration `p2_03_control_room`, additive only | Met | `src/migrations/20261214_080016_p2_03_control_room.ts`: up has 2 `CREATE TYPE`, 1 `ALTER TYPE … ADD VALUE`, 9 `ADD COLUMN` (none `NOT NULL`), 7 `CREATE INDEX`; no `DROP`, `RENAME` or `SET NOT NULL` |
| §4 Seed guard with a clear message, unit-tested | Met | `src/seed/guard.ts`; `tests/unit/seed-guard.test.ts` (6 tests); `pnpm seed` on the dev branch passed the guard |
| §4 Integration tests keep their `test_` schemas | Met | `tests/integration/helpers.ts` unchanged |
| §4 Dev and content branches documented | Met | `docs/engineering/local-development.md` §2, "Two database branches" |
| §4 Screenshot user on the dev branch only | Met | `apps/web/scripts/screenshots.ts`: refuses the production endpoint and any database failing the seed guard; random password held in memory; deletes the user in `finally` |
| §5 Exhibit `headingLevel` 2 or 3, 3 inside interfaceStudy, a test, `vitest.config.mts` removed | Met | `src/exhibits/heading.ts`, the four exhibits, `InterfaceStudy.tsx`; `exhibits.test.tsx` "exhibit heading level"; `src/exhibits/vitest.config.mts` deleted |
| §6 Smoke additions | Met | `/record` no year bands; `/cv` no seeded period; anonymous `/admin/review` → login redirect (see "Deviations" for the redirect's form) |
| §6 Gates | Met | See "Commands executed" |
| §7 Screenshots by the DevTools-protocol method, script committed | Met | `apps/web/scripts/screenshots.ts`; 9 captures listed under "Screenshots" |

## Commands executed

All from the worktree root `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-03` unless noted. Run one after another.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Exit 0 (start of the task) |
| `pnpm generate:types`, `pnpm generate:importmap` (apps/web) | Exit 0 each time they ran |
| `pnpm payload migrate:create p2_03_control_room` (apps/web) | `Migration created at …\src\migrations/20261214_080016_p2_03_control_room.ts` |
| `pnpm test` (first full run, before the last fixes) | 228 of 229. Failed: `import-ban.test.ts` "src/components … never imports Payload", because the admin components were under `src/components/admin/`. Fixed in `af0cfc5` by moving them to `src/admin/components/`; the rule is unchanged. Duration 1625 s |
| `pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode build` (1) | Build exit 1: "Failed to collect page data for /record/[slug]", Postgres 42703 (missing column): the dev schema had not received the new fields yet. 44 s, Node peak 1540 MB, free memory min 387 MB, 4 samples below 512 MB in one dip (9.7–16.7 s); free memory before the build was 1491 MB |
| `pnpm seed` | Exit 0; the guard passed; the schema push added the new columns; `organizations=4 skills=5 projects=9 credentials=6 education=2 experience=3 notes=3 decision-records=3` |
| `measure.ps1 -Mode build` (2) | Exit 0, 25 s, Node peak 1055 MB, free memory min 1196 MB, 0 samples below 512 MB |
| `PORT=3100 ADMIN_HOSTS='localhost:3000,127.0.0.1:3000,localhost:3100' pnpm start`, then `pwsh -NoProfile -File apps/web/scripts/smoke-test.ps1 -BaseUrl http://localhost:3100` | 201 passed, 3 failed: the anonymous `/admin/review` redirect form (2 checks) and "March 2024" on `/work/demo-public-flagship` (a Timeline block date). Both fixed in `1d5c9b0` |
| `measure.ps1 -Mode build` (3, final application code) | Exit 0, 32 s, Node peak 1118 MB, free memory min 730 MB, 0 samples below 512 MB; 29 static pages |
| `pnpm start` as above, then the smoke test as above | **204 of 204 passed**, exit 0 |
| `pnpm --filter web screenshots http://localhost:3100 .scratch/screenshots` | Exit 0, 9 files, no overflow reported. Run twice; the second run opens the navigation before its capture |
| `pnpm test` (final code) | **229 of 229 passed**, 18 files, exit 0, 1637 s |
| `pnpm typecheck` (final code) | Exit 0 (`next typegen` then `tsc --noEmit`, no errors) |
| `pnpm lint` (final code) | Exit 0: 0 errors, 12 warnings, all unused `payload`/`req` arguments in the three generated migrations |

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Unit and exhibit tests (11 files) | Yes | 160 | 0 | |
| Integration (7 files, each in its own `test_` schema on the dev branch) | Yes | 69 | 0 | |
| Smoke test, port 3100 | Yes | 204 | 0 | |
| Screenshots | Yes | 9 captures | | |
| The review queue's buttons clicked in a browser | No | | | The integration tests call `publishFromQueue`, which the action calls. The action's form parsing (`one` = "mode\|key", or `mode` with every `item`) and the `useActionState` result were not exercised: **Unverified** |
| `payload migrate` on a database built from the earlier migrations | No | | | Development uses schema push, as in P2-01 |
| Screen reader or automated accessibility audit of the admin | No | | | Not in scope; see the navigation-order limitation |

New tests: `tests/unit/seed-guard.test.ts` (6), `tests/unit/site-path.test.ts` (2), `tests/integration/review.int.test.ts` (9), `tests/integration/dates.int.test.ts`, the "record ordering" unit tests, the exhibit heading-level tests and the Timeline test in `exhibit-content.test.ts`.

## Screenshots

In `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-03\.scratch\screenshots\` (git-ignored), taken from the final build on port 3100 with the synthetic seed:

| File | Shows |
| --- | --- |
| `admin-login.png` | The mark, the accent rule and "CONTROL ROOM · PRIVATE" above Payload's login form |
| `admin-dashboard.png` | Waiting for you (1 draft: "Demo Draft (synthetic)"), New correspondence (0), The wings with counts and links, Quick actions |
| `admin-navigation.png` | The six groups in order |
| `admin-review.png` | The queue with one row, the bulk and per-row buttons |
| `admin-project-edit.png` | "View on site" beside the document controls; Order in the sidebar; the Period group's note "dates are never shown on the public site (ADR-0013)" |
| `public-record-desktop.png`, `public-record-mobile.png` (390 px) | Four sections; only credential completion dates |
| `public-about-desktop.png`, `public-about-mobile.png` (390 px) | "Skills and tools": three disciplines, then Tools |

## Files

- **Created:**
  - Admin: `src/admin/groups.ts`, `review.ts`, `review-actions.ts`, `site-path.ts`, and `src/admin/components/` `Avatar.tsx`, `Dashboard.tsx`, `Mark.tsx`, `ReviewForm.tsx`, `ReviewView.tsx`, `ViewOnSite.tsx`.
  - Styles and assets: `src/app/(payload)/custom.scss`, `public/favicon.svg`.
  - Content and seed: `src/content/record.ts`, `src/exhibits/heading.ts`, `src/seed/guard.ts`.
  - Migration: `src/migrations/20261214_080016_p2_03_control_room.ts` and `.json`.
  - Scripts and examples: `scripts/screenshots.ts`, `content-examples/demo-package/credential-records.json`.
  - Tests: `tests/unit/seed-guard.test.ts`, `tests/unit/site-path.test.ts`, `tests/integration/dates.int.test.ts`, `tests/integration/review.int.test.ts`.
  - Docs: `docs/decisions/0013-dates-and-content-branch.md`, `docs/tasks/P2-03-control-room.md`, `docs/tasks/P2-01-V-verify.md`, this report.
- **Modified:**
  - Every collection and global (groups and descriptions; new fields where §3 says).
  - Config, layouts and types: `payload.config.ts`, the `(payload)` layout and import map, the public layout (favicon), `payload-types.ts`.
  - Public-data: `values.ts`, `index.ts`, `projects.ts`, `record.ts`, `blocks.ts`.
  - Public pages: `/record`, `/record/[slug]`, `/work`, `/work/[slug]`, `/collections`, `/laboratory`, `/cv`, `/about`.
  - Content helpers: `content/format.ts`, `options.ts`, `wings.ts`.
  - Fields and blocks: `fields/content.ts`, `blocks/exhibit-blocks.ts`, `components/blocks/Timeline.tsx` and its CSS, `InterfaceStudy.tsx`, `ExhibitBlocks.tsx`.
  - Exhibits: the four exhibits and their CSS, `exhibits/index.ts`, the exhibit registry types.
  - Seed and scripts: `seed/index.ts`, `scripts/smoke-test.ps1`, `package.json` (`screenshots` script).
  - Tests: `museum.int.test.ts`, `museum-helpers.test.ts`, `exhibit-content.test.ts`, `exhibits.test.tsx`.
  - Docs: `docs/README.md`, `docs/content/content-package.md`, `docs/engineering/local-development.md`, `docs/status/project-status.md`.
- **Removed:** `src/app/(frontend)/record/page.module.css` (the timeline styles), `src/exhibits/vitest.config.mts`.

## Decisions made without explicit instruction

1. **Timeline blocks show no dates.** The smoke test found "March 2024" on the flagship: a Timeline block's milestone date, not the period field. ADR-0013 says "The only dates shown publicly are credential completion dates and note publication dates". So public-data orders the entries by date and then drops the date and precision; the block renders milestones without dates. The admin field stays, with a description that says so. This applies to every host of the block, notes included. If the owner wants dated milestones, that needs an ADR change.
2. **Admin components live in `src/admin/components/`.** `src/components/` is shared with public pages, and `import-ban.test.ts` (ADR-0008 R2) forbids Payload imports there.
3. **Museum first by CSS `order`.** Payload orders groups by first appearance, collections before globals; reordering without forking the nav is only possible visually. See "Known limitations".
4. **The review queue's rules at the edges:**
   - A global that was never saved does not appear: it reads back with the default "draft" and no `updatedAt`, and there is nothing to publish.
   - "Publish as public" on a global fails that item with "A global has no visibility: use Publish".
   - Labels are fixed in `review.ts`, matching the navigation.
5. **View on site** appears when the *published* version is public and has a page, even if a newer draft exists: the link goes to what the site serves.
6. **Dashboard wing counts:**
   - Work, Collections and Laboratory count projects by gallery.
   - Archive counts credentials.
   - The Record counts education, experience, credentials and projects, so it overlaps the others.
   - Writing counts notes, and Colophon counts decision records.
   - About, Correspondence and Ask show "—".
7. **Admin times are shown in UTC**, labelled "UTC".
8. **Skills `kind` is optional** with the default "skill", so existing rows and imports need no change.
9. **The Record wing's default label** is now "Wing E · Background", and its description matches the four sections.
10. **The example content package's credentials** were restored as `credential-records.json`. P2-01's `credentials.json` was never committed, because `.gitignore` and the pre-commit guard refuse `credentials*.json`. `content-package.md` now warns about that file name.
11. **One server for the smoke test and the screenshots:** `ADMIN_HOSTS` was the two default hosts plus `localhost:3100`.

Nothing here needs a new ADR, except decision 1 if the owner disagrees with it.

## Deviations from the task

- **The anonymous `/admin/review` redirect is streamed.** Payload's admin page streams, so the view's `redirect()` reaches the browser as Next.js's streamed redirect (`NEXT_REDIRECT;replace;/admin/login?redirect=%2Fadmin%2Freview;307`) in a 200 response, not as an HTTP 307. Payload's own `/admin` behaves the same (`NEXT_REDIRECT;replace;/admin/login;307`, status 200). The smoke check accepts either form and also requires that no queue markup is sent; it passes. The publish action refuses an anonymous call on its own (integration test).

## Security and privacy notes

- No file outside the repository was opened, except a directory listing of the P2-01 session's scratchpad to look for its screenshot script. The script was gone, so `screenshots.ts` was written new.
- `.env.local` was never opened.
- Every admin read and write in `src/admin/` passes `user` and `overrideAccess: false`. `overrideAccess: true` appears only in the screenshot script (creating and deleting its throwaway user, and finding the demo project's id) and in tests.
- The server action trusts nothing from the form:
  - The keys are matched against the queue it recomputes as the authenticated user.
  - The mode must be one of two literals.
  - Collections outside the eight never enter the queue.
- The screenshot user `screenshot@example.invalid` was created and deleted twice on the dev branch. The script exited 0 and printed no deletion error both times. I did not query the users table afterwards.
- The seed guard's message names neither stored value (unit test "never repeats the stored value in its message").
- The admin CSP is unchanged. The avatar is a monogram, so the Gravatar image that the CSP blocked is no longer requested.

## Problems encountered

- The first full `pnpm test` failed the import ban (fixed by moving the components).
- The first build failed because the dev schema lacked the new columns. `pnpm seed`, which pushes the schema outside production, fixed it.
- During that first build, free memory fell to 387 MB in one continuous dip of 4 samples. The task's stop rule is "below 0.5 GB twice during a build". I counted this as the first occurrence and would have stopped at a second; the next two builds stayed above 1196 MB and 730 MB.
- The first smoke run failed 3 checks (see "Commands executed").
- A schema push for each integration file took about 4 minutes today, so a full `pnpm test` took about 27 minutes (1625 s and 1637 s), against the 6 minutes measured in P1-01.

## Known limitations

- **Navigation focus order:** Museum is first on screen but last in the DOM, so keyboard and screen-reader order reaches it after System. Fixing it means replacing Payload's nav, which the task rules out.
- The anonymous `/admin/review` redirect is a streamed redirect, as for every Payload admin page (see "Deviations").
- The review action's form handling and the `useActionState` result were not exercised in a browser (**Unverified**).
- The migration was generated and read, not applied with `payload migrate`.
- Two seed summaries still say "with a year-precision period". They are synthetic text and no date is shown.

## Remaining work

- None inside the task. The owner merges after independent verification.

## What the verifier should check first

1. `src/admin/review.ts` and `src/admin/review-actions.ts`: authentication from the headers, the queue as the allow-list, `overrideAccess: false` on every write.
2. Decision 1 (Timeline dates) against ADR-0013.
3. The `/admin/review` smoke check's two accepted forms (`apps/web/scripts/smoke-test.ps1`).
4. On the dev branch, click Publish and Publish as public in the queue; then run `pnpm seed` again to put the demo draft back.
5. The navigation-order limitation.

## Recommended next actions

- Apply the migrations with `payload migrate` on a fresh Neon branch before the first deployment (carried over from P2-01).
- Point the main checkout at the `content` branch (owner, ADR-0013) and create the owner's account there.
- If a keyboard-first admin matters, decide whether a replacement nav (a fork) is acceptable for the DOM order.
