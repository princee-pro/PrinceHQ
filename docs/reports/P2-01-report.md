# P2-01 report: the museum (site architecture, exhibit system and every wing)

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code, Claude Opus 5.5 |
| Phase | T2, Experience |
| Date | 2026-12-13 |
| Starting state | `task/P2-01-museum` from `main` at `63bc4e6` |
| Ending state | `task/P2-01-museum`, last commit is the one that adds this report (four commits before it: `ac6292d`, `4f3e68b`, `ed826bd`, `5023fc4`) |
| Overall status | **Blocked.** Code, docs, unit tests, typecheck and lint are done. Everything that needs the database is not run, because `apps/web/.env.local` is missing in the worktree. |

## Summary

- **Content model.** Extended for the museum: Projects with galleries, Credentials with exhibits, Experience, Education, Organizations, Notes, Decision records and the private Inquiries collection, plus the Wings, Contact, Profiles, About and Site settings globals.
- **Blocks and pages.** The ten exhibit blocks are server components with CSS Modules. Every route of section 1 and section 10 exists, plus nine museum components.
- **Public data.** Every public read goes through `src/server/public-data`. The contact email and WhatsApp number are read only behind the two POST routes.
- **Seed and import.** The seed is synthetic. The new `pnpm import:content` writes only private drafts.
- **No client JavaScript.** Nothing on the public pages needs JavaScript (P1-04). Filters, zoom and lanes use query strings, GET forms and anchors. The inquiry form is a server action that works as a plain POST.
- **Gates.**
  - `pnpm typecheck` passes, as does the TypeScript pass of `pnpm build`.
  - `pnpm lint` shows 0 errors.
  - All 135 unit tests pass.
  - `pnpm build` compiles, then stops at page-data collection with Payload's "missing secret key" (no env file).
- **Not run (Blocked):**
  - creating the schema migration, and the seed run
  - the integration tests, written: 3 new files
  - a full build, `pnpm start` on port 3100 and the smoke test
  - the screenshots
- **Unblocking.** The owner copies the env file (section "Remaining work"). The task file says the agent makes this copy, but the copy was refused in this session (outside the folders the session may touch), and `docs/engineering/local-development.md` §2 says the owner makes it.

## Route map

| Route | Wing | What it shows | Interaction without JavaScript |
| --- | --- | --- | --- |
| `/` | Atrium | Hero (specimen label, name, positioning line, now line), `openTo` lines when `showOpenTo` is on, floor plan: one entrance per wing with what it holds and a live count | Links |
| `/work` | Flagship gallery | Three large entrances to the flagship exhibits | Links |
| `/work/[slug]` | Gallery of the project | Exhibit header, depth ruler, table of contents, body, blocks, skills (link to `/ask?q=`), organisations, links. Collection and laboratory projects use the same page; the depth trail follows the project's gallery. | Anchors |
| `/collections` | Collections | Cabinet cards | GET form: `?discipline=` and `?status=` |
| `/laboratory` | Laboratory | Projects by stage: idea, experiment, paused | Chip links: `?stage=` |
| `/archive` | Archive | Programmes with their courses, single credentials; issuer, completion date, Verify link | Links |
| `/archive/[slug]` | Archive | Credential exhibit: syllabus, courses, skills, verification link, related projects, programme link when the programme has its own page | Links |
| `/record` | Record | Timeline: a band per year (newest first), lanes for education, work, credentials and projects; multi-year entries get "continued" rows; link to `/cv` | Lane chips `?lane=` (repeatable), zoom GET form `?from=&to=`, year anchors `#y2024` |
| `/record/[slug]` | Record | Experience: organisation link and monogram ("··" when confidential), period (years only at year precision), engagement type, titles, blocks, confidentiality note, methods, stack, "References available on request." Education: modules and roles. | Anchors |
| `/writing`, `/writing/[slug]` | Writing | Notes and essays, with blocks | Links |
| `/colophon` | Colophon | Team, governance, decision records (anchored by slug) | `<details>` for each record |
| `/correspondence` | Correspondence | Inquiry form (stored in Inquiries, honeypot, rate limit, no email sent), POST buttons for email and WhatsApp, booking link (`rel="noopener"`), `openTo` lines, contact profiles, link to `/cv` | Server-action POST form; status from `?sent=1`, `?error=rate`, `?error=invalid&field=` |
| `POST /correspondence/email` | | Small page with the address and a `mailto:` link; `noindex`, `Cache-Control: no-store`; 429 after 5 attempts per client per 10 minutes; GET answers 405 | Plain form POST |
| `POST /correspondence/whatsapp` | | 303 to `https://wa.me/<digits>`; `noindex`, `no-store`; same rate limit; GET answers 405 | Plain form POST (CSP `form-action 'self' https://wa.me`) |
| `/ask` | Ask | Search over the published and public projection, with excerpts; no AI | GET form `?q=` |
| `/about` | The Maker | Portrait in greyscale, or a monogram plate (the portrait is a placeholder until P1-05), blocks, location, languages, interests | None needed |
| `/cv` | | Print-ready A4 CV: experience, education, credentials, skills by discipline; never a phone number or street address; the note "Print or save as PDF" | The browser's own print command |

Every page has the header with the wings, a depth ruler, the footer ("© <year> <ownerName>. All rights reserved." and the timezone label, the remaining rooms, the footer profiles), a skip link, one `h1` and landmarks.

## Block list

| Block | Component | Notes |
| --- | --- | --- |
| narrative | `Narrative.tsx` | Rich text, optional drop cap and pull quote |
| specimen | `Specimen.tsx` | Specimen label with the record's facts |
| diagram | `Diagram.tsx` | SVG drawn on the server (`diagram-layout.ts`: longest-path layers, one barycentre pass); `role="img"`, title and description, legend, text alternative in `<details>`; invalid graphs are dropped |
| pipeline | `Pipeline.tsx` | Stages with status: done, in progress, planned, not authorised |
| principles | `Principles.tsx` | Numbered statements with rationale |
| figure | `Figure.tsx` | Placeholder plate until P1-05 serves media; label "Interface study (reconstruction)" where relevant |
| interfaceStudy | `InterfaceStudy.tsx` | Renders the P2-02 exhibit from `src/server/exhibit-registry.ts`; a labelled plate "Interface study · in preparation" until P2-02 is merged |
| metrics | `Metrics.tsx` | Only metrics with a source are shown; publishing or importing one without a source is refused |
| evidence | `Evidence.tsx` | Links with kinds; external links `rel="noopener noreferrer"`; unsafe URLs dropped |
| timeline | `Timeline.tsx` | Dated entries, sorted, month or year precision |

The blocks are offered on Projects, Experience, Notes and About.

**Components** (`src/components/museum/index.tsx`):
- SpecimenLabel, DepthRuler, ExhibitHeader, WingEntrance, CabinetCard, VerifyLink, OrgMonogram, Plate and HairlineRule;
- also TableOfContents, ProfileLinks, EmptyState and Section.

**Motion:** CSS only. `animation-timeline: view()` is applied to `[data-reveal]`, inside `@supports` and `prefers-reduced-motion: no-preference`.

## Screenshots

**Not taken (Blocked).** Desktop and mobile screenshots of `/`, `/work/demo-public-flagship`, `/record` and `/archive` need a seeded database and a running server. The commands are in "Remaining work"; the files go to `.scratch/screenshots/` in the worktree.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| §1 Every route exists and renders without client JavaScript | Implemented; Not tested at runtime | Routes listed above; smoke test written; server not started |
| §2 Content model plus a migration | Model implemented; **migration not created** (Blocked) | `payload migrate:create` needs a database connection |
| §3 Ten blocks, server components with CSS Modules, on Projects, Experience and Notes | Met (compiles; unit-tested helpers) | `src/components/blocks/`; `tests/unit/exhibit-content.test.ts` |
| §4 Components, CSS-only motion with reduced motion, accessibility basics | Implemented; Not tested in a browser | `src/components/museum/`, `global.css` |
| §5 Import command | Implemented; check covered by unit tests; writes Not tested | `tests/unit/content-package.test.ts` (15 tests pass); `tests/integration/import.int.test.ts` not run |
| §7 Seed | Implemented; Not run | `src/seed/index.ts` |
| §8 Public-data tests for every new collection | Written; Not run | `tests/integration/museum.int.test.ts` |
| §8 Inquiries tests | Written; Not run | `tests/integration/correspondence.int.test.ts` |
| §8 Import tests | Written; Not run | `tests/integration/import.int.test.ts` |
| §8 Smoke check of every route | Written; Not run | `apps/web/scripts/smoke-test.ps1` |
| §8 `pnpm typecheck` | Met | Exit 0 |
| §8 `pnpm lint` | Met | 0 errors, 4 warnings (all in the P1 migration, unchanged) |
| §8 `pnpm test` | Unit part met (135/135); integration Not run | Integration setup needs `apps/web/.env.local` |
| §8 `pnpm build` | Not met (Blocked) | Compiles and passes TypeScript, then fails at "Collecting page data": missing secret key |
| §10 Contact values never in a GET response | Implemented; Not tested at runtime | Public data never selects them (anonymous field access hides them as well); smoke test and `museum.int.test.ts` check it |
| §10 Booking `rel="noopener"`, profiles, footer, `openTo`, `/about`, `/cv`, Experience fields, year precision | Implemented; Not tested at runtime | Pages and seed; smoke checks written |

## Commands executed

All from the worktree root `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01` unless shown.

| Command | Result |
| --- | --- |
| `git worktree add ..\worktrees\P2-01 -b task/P2-01-museum main` (from `platform`) | Worktree created |
| `Copy-Item ..\..\secrets\web.env.local apps\web\.env.local` | Refused by the session's permission rules (outside the allowed folders); not retried |
| `pnpm check-env` (several times, last at the end) | `apps/web/.env.local: missing (copy it from PrinceHQ/secrets/web.env.local, see docs/engineering/local-development.md)`, exit 1 |
| `pnpm --filter web generate:types` | Types regenerated without a database |
| `pnpm typecheck` | First run: **failed**. `next typegen` rejected the two-target `@exhibits-entry` tsconfig path ("should be an array with one element"). After the fix: `✓ Types generated successfully`, `tsc --noEmit` silent, exit 0 |
| `pnpm lint` | `✖ 4 problems (0 errors, 4 warnings)`, all in `src/migrations/20261211_125154_initial.ts` |
| `pnpm --filter web test:unit` | `Test Files 8 passed (8)`, `Tests 135 passed (135)` |
| Free memory before the build (PowerShell, `Win32_OperatingSystem`) | 1.9 GB |
| `pnpm build` | `✓ Compiled successfully in 16.9s`, `Finished TypeScript in 11.4s`, then `Error: missing secret key` and `Failed to collect page data for /record/[slug]`, exit 1 |
| `git commit` (four commits) | The pre-commit guard passed each time |

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Unit (8 files) | Yes | 135 | 0 | |
| Integration, P1 files (`access`, `lifecycle`) | No | | | Needs `apps/web/.env.local` |
| Integration, new: `museum.int.test.ts` (public data for every new collection and global) | No | | | Same |
| Integration, new: `correspondence.int.test.ts` (Inquiries, honeypot, rate limit, POST channels) | No | | | Same |
| Integration, new: `import.int.test.ts` (dry run, drafts, idempotence, metric, published record, media) | No | | | Same |
| Smoke test (`smoke-test.ps1`) | No | | | Needs a seeded database and `pnpm start` |

## Files

- **Created:**
  - routes under `apps/web/src/app/(frontend)/`: about, archive, ask, collections, colophon, correspondence (with the two `route.ts`), cv, laboratory, `record/[slug]`, work, writing
  - `_components/`
  - `src/components/museum/`, `src/components/blocks/`
  - `src/blocks/exhibit-blocks.ts`
  - collections: Notes, DecisionRecords, Inquiries
  - globals: Wings, Contact, Profiles, About
  - `src/content/` helpers
  - public-data modules split by wing
  - `src/server/correspondence/`, `src/server/exhibit-registry.ts`, `exhibits-fallback.ts`, `exhibits-entry.d.ts`
  - `src/import/content-package.ts`, `scripts/import-content.ts`, `content-examples/demo-package/`, `public/correspondence.css`
  - unit and integration tests
  - `docs/content/content-package.md`, this report
- **Modified:**
  - the existing collections, `options.ts`, `fields/content.ts`, `SiteSettings.ts`, `payload.config.ts`, `payload-types.ts`
  - the existing pages and layout
  - `tokens.css`, `global.css`
  - `next.config.ts`, `tsconfig.json`, `vitest.config.mts`
  - `smoke-test.ps1`, the seed
  - the P1 integration tests and helpers
  - both `package.json` files (scripts only)
  - docs: `README.md`, `resource-pipeline.md`, `content-model.md`, `local-development.md`, `project-status.md`, the strategic assessment, the education template
- **Removed:** none. Nothing under `apps/web/src/exhibits/` was created or changed.

## Decisions made without explicit instruction

- `verificationUrl` (the existing P1 field) is the Verify link. `ownerName` lives on Site settings.
- **Profiles** is a new global, separate from Contact, so profile links can appear in the header, footer and Correspondence by placement.
- **Period** is an unnamed group. The existing `startDate` and `endDate` columns stay as they are; the change is additive and renames nothing.
- **Optional slugs** on Credentials, Experience, Education and Organizations: a record without a slug has no page of its own.
- **Inquiries** has no drafts and no visibility, and stores nothing about the sender's connection.
- **Rate limit:** 5 attempts per client per 10 minutes, per endpoint, in memory per server process. A shared store is needed only with several instances (to decide at P1-04).
- **Honeypot:** a filled honeypot gets the same "sent" page as a person, and nothing is stored.
- **Collection and laboratory projects** use `/work/[slug]`; the depth trail follows the project's gallery.
- **`public/correspondence.css`** duplicates a few token values: the POST pages are plain HTML outside the app bundle, and the CSP forbids inline styles.
- **"Print or save as PDF"** on `/cv` is text, not a button: a button would need `window.print()`, which is client JavaScript.
- **The Record timeline** runs newest first.
- **The exhibits switch.** `@exhibits-entry` resolves at build time to `src/exhibits/index.ts` when P2-02's module exists, else to a fallback. It is set in `turbopack.resolveAlias` and in `vitest.config.mts`, and `src/server/exhibits-entry.d.ts` declares the contract for TypeScript. A two-target tsconfig path broke `next typegen` (see "Problems encountered").
- **Import of globals** (section 10): always a draft, and for every global the output gives field names only, not just for Contact.
- **Import of a published record:** the published version is untouched, and the new draft version carries `visibility: private` as section 5 requires. Publishing that draft therefore makes the record private until the owner sets its visibility again. **For the verifier:** this follows the letter of section 5; the alternative is to keep the existing visibility on records that already exist.

## Deviations from the task

- **No migration file yet.** `payload migrate:create p2_01_museum` needs a database connection. It runs once the env file exists.
- **No screenshots, no smoke run, no integration run, no full build.** All are blocked by the same missing file.
- **Media are placeholders** (figure, portrait, organisation logo) until P1-05 serves media publicly, as section 1 and the P1-01 limitation imply.

## Security and privacy notes

- **No private folder was opened.** No file in `owner-resources/`, `content-workbench/` or `secrets/` and no `.env*` file was read. `pnpm check-env` prints presence only.
- **Contact values.** `publicEmail` and `whatsappNumber` have owner-only field access. The public-data module never selects them. `channels.ts` reads them with `overrideAccess`, one field at a time, from the published version only, and only for the two POST routes. Their answers are `no-store` and `noindex`.
- **The CSP change** is exactly `form-action 'self' https://wa.me`. Nothing else in the CSP changed.
- **Import output** names files, record positions and field paths, never values. A unit test checks this with a marker value.
- **No new runtime or development dependency.** `pnpm-lock.yaml` is unchanged.

## Problems encountered

- **The secrets copy was refused** in this session, as described above.
- **`next typegen` failed on a two-target tsconfig path.** SWC's resolver asserts one target for a path without `*`. It was found by running the real gate (`pnpm typecheck`) instead of bare `tsc`, and fixed in `5023fc4`. The build's compile stage confirms that the alias now resolves.
- **The first smoke-test draft** checked for "no `<script>` element", which would fail on every page: Next.js always emits its script tags, and the CSP blocks them. The check is now "no inline event handlers and no `javascript:` links".

## Known limitations

- **No hydration** until P1-04, as in P1-01. With hydration, P1-04 could add:
  - filters that apply without a page load;
  - a print button on `/cv`;
  - copying the email address after the POST;
  - a table of contents that highlights the current section.

  None of these is needed for the pages to work.
- **The rate limit** is per process and resets when the server restarts.
- **The `@exhibits-entry` switch is decided at build time.** After P2-02 is merged, a fresh build (or a restart of `pnpm dev`) is needed for exhibits to appear.

## Remaining work

Run these one after another, from the worktree root `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01`, in PowerShell:

1. **Owner:** `Copy-Item ..\..\secrets\web.env.local apps\web\.env.local`, then `pnpm check-env`. Exit 0 is expected.
2. `pnpm --filter web payload migrate:create p2_01_museum`. Commit the generated files.
3. `pnpm seed`, about 1 minute.
4. `pnpm test`. About 6 minutes or more with the three new integration files; the computer must stay awake and online.
5. Close Chrome, check free memory, then `pnpm build`, about 1 to 2 minutes.
6. `$env:PORT = 3100; pnpm start`. Leave it running.
7. In a second window: `pwsh -NoProfile -File apps/web/scripts/smoke-test.ps1 -BaseUrl http://localhost:3100`.
8. Screenshots with headless Edge, desktop and mobile, into `.scratch\screenshots\`. For example: `& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --window-size=1440,2400 --screenshot="$PWD\.scratch\screenshots\atrium-desktop.png" http://localhost:3100/`, and the same with `--window-size=390,2400` for mobile. Repeat for `/work/demo-public-flagship`, `/record` and `/archive`.
9. Update this report with the real outputs and move the status to Implemented.

## What the verifier should check first

1. **Contact values in GET responses.** Neither `curator@example.invalid` nor `250700000000` may appear in any GET response, including `/cv`, `/correspondence` and the RSC payload inside the HTML. The smoke test scans the whole body.
2. **Imports of published records** and what they do to visibility (see "Decisions").
3. **`apps/web/next.config.ts`:** the alias, and that the CSP change is limited to `form-action`.
4. **`src/server/public-data/`:** every new `select`, and the `assertPublic` and `publicRelation` checks.

## Recommended next actions

- Unblock and run the steps above.
- At P1-04, decide the rate-limit store and the script-hash CSP that would allow hydration.
