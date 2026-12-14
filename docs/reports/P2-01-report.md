# P2-01 report: the museum (site architecture, exhibit system and every wing)

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code, Claude Opus 5.5 |
| Phase | T2, Experience |
| Date | 2026-12-13 |
| Starting state | `task/P2-01-museum` from `main` at `63bc4e6` |
| Ending state | `task/P2-01-museum`; the last commit is the one that updates this report. Before it: `ac6292d`, `4f3e68b`, `ed826bd`, `5023fc4`, `d3a887e` (the report while it was blocked) and `bcaa407` (the P2-02 merge, made on the owner's instruction). |
| Overall status | **Implemented.** Every gate ran and passed: typecheck, lint (0 errors), `pnpm test` (199 of 199), build, the smoke test (151 of 151) and the screenshots. The P2-02 exhibits are merged in and verified in one build. Independent verification is still open. |

## Summary

- **Content model.** Extended for the museum:
  - Projects with galleries, Credentials with exhibits, Experience, Education, Organizations, Notes, Decision records and the private Inquiries collection;
  - the Wings, Contact, Profiles, About and Site settings globals.
  - The migration `20261213_171205_p2_01_museum` is additive only.
- **Blocks and pages.** The ten exhibit blocks are server components with CSS Modules. Every route of section 1 and section 10 exists, plus the museum components.
- **Public data.** Every public read goes through `src/server/public-data`. The contact email and the WhatsApp number are read only behind the two POST routes.
- **Seed and import.** The seed is synthetic. `pnpm import:content` writes only drafts: new records are private, existing records keep their visibility. It never publishes.
- **No client JavaScript.** Nothing on the public pages needs JavaScript (P1-04). Filters, zoom and lanes use query strings, GET forms and anchors. The inquiry form is a server action that works as a plain POST.
- **Integration with P2-02.** `task/P2-02-exhibits` is merged into this branch (`bcaa407`, a clean merge). The exhibit tests run in the root Vitest config as a third project, `exhibits`. The seed flagship shows `axiis-console` and `fxil-pipeline` through two interfaceStudy blocks.
- **Gates** (all from the final tree):
  - `pnpm typecheck`: exit 0.
  - `pnpm lint`: 0 errors, 8 warnings. All are unused `payload`/`req` arguments in the two generated migrations.
  - `pnpm test`: 14 files, 199 tests passed.
  - `pnpm build`: exit 0.
  - Smoke test on port 3100: 151 checks passed.
  - Screenshots: 12, plus a 360 px overflow check on 16 routes, all passed.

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

Every page has:
- the header with the wings;
- a depth ruler;
- the footer: "© <year> <ownerName>. All rights reserved.", the timezone label, the remaining rooms and the footer profiles;
- a skip link, one `h1` and landmarks.

## Block list

| Block | Component | Notes |
| --- | --- | --- |
| narrative | `Narrative.tsx` | Rich text, optional drop cap and pull quote |
| specimen | `Specimen.tsx` | Specimen label with the record's facts |
| diagram | `Diagram.tsx` | SVG drawn on the server (`diagram-layout.ts`: longest-path layers, one barycentre pass); `role="img"`, title and description, legend, text alternative in `<details>`; invalid graphs are dropped |
| pipeline | `Pipeline.tsx` | Stages with status: done, in progress, planned, not authorised |
| principles | `Principles.tsx` | Numbered statements with rationale |
| figure | `Figure.tsx` | Placeholder plate until P1-05 serves media; label "Interface study (reconstruction)" where relevant |
| interfaceStudy | `InterfaceStudy.tsx` | Renders the P2-02 exhibit named by `exhibitKey`, through `src/server/exhibit-registry.ts`. An unknown key shows the plate "Interface study · in preparation". |
| metrics | `Metrics.tsx` | Only metrics with a source are shown; publishing or importing one without a source is refused |
| evidence | `Evidence.tsx` | Links with kinds; external links `rel="noopener noreferrer"`; unsafe URLs dropped |
| timeline | `Timeline.tsx` | Dated entries, sorted, month or year precision |

The blocks are offered on Projects, Experience, Notes and About.

**Components** (`src/components/museum/index.tsx`):
- SpecimenLabel, DepthRuler, ExhibitHeader, WingEntrance, CabinetCard, VerifyLink, OrgMonogram, Plate and HairlineRule;
- also TableOfContents, ProfileLinks, EmptyState and Section.

**Motion:** CSS only. `animation-timeline: view()` is applied to `[data-reveal]`, inside `@supports` and `prefers-reduced-motion: no-preference`.

## Integration with P2-02

- **The merge.** `git merge --no-ff task/P2-02-exhibits -m "merge: P2-02 flagship exhibits into P2-01 for integration"` was clean (`bcaa407`). It brought `apps/web/src/exhibits/` and `docs/reports/P2-02-report.md`. Nothing under `apps/web/src/exhibits/` was edited afterwards.
- **The switch.** `@exhibits-entry` now resolves to `src/exhibits/index.ts`, with keys `axiis-console`, `axiis-architecture`, `fxil-pipeline` and `princehq-ledger`.
  - Evidence from the served HTML of `/work/demo-public-flagship`:
    - `id="exhibit-7"` and `id="exhibit-8"` are present;
    - the P2-02 caption "Interface study: a reconstruction for illustration, not a screenshot." appears;
    - "in preparation" appears 0 times.
  - The two exhibit screenshots show the AXIIS Signal Console and the FX Intelligence Lab pipeline inside the seed's interfaceStudy blocks.
- **Tests.** `apps/web/vitest.config.mts` has a third project: `{ extends: true, test: { name: 'exhibits', include: ['src/exhibits/**/*.test.tsx'] } }`. `pnpm test` runs it: 1 file, 12 tests.
- **Changes P2-02 would need.** Recorded here only, not made:
  1. **Heading level.** Each exhibit renders its own `<h2>` ("AXIIS Signal Console", "FX Intelligence Lab"). The interfaceStudy block section already has an `h2` heading ("Interface study: console (seed)"), so the exhibit heading arguably belongs at `h3`. A `headingLevel` prop, or an `h3` default, would fix the outline. Every page still has exactly one `h1`; the smoke test checks that.
  2. **An unused config.** P2-02 ships `src/exhibits/vitest.config.mts`, which the root config does not use. It can go, or stay for running the exhibits on their own.

## Screenshots

All 12 are in `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01\.scratch\screenshots\`, a git-ignored folder. They were taken from the final build on port 3100.

| File | Page | Size (px) |
| --- | --- | --- |
| `atrium-desktop.png`, `atrium-mobile.png` | `/` | 1440 × 1867, 390 × 3338 |
| `work-flagship-desktop.png`, `work-flagship-mobile.png` | `/work/demo-public-flagship` | 1440 × 7000, 390 × 7000 (cut at 7000) |
| `record-desktop.png`, `record-mobile.png` | `/record` | 1440 × 2544, 390 × 4285 |
| `archive-desktop.png`, `archive-mobile.png` | `/archive` | 1440 × 1634, 390 × 1933 |
| `exhibit-axiis-console-desktop.png`, `-mobile.png` | `#exhibit-7` on the flagship (the `axiis-console` exhibit) | 835 × 1566, 374 × 1842 |
| `exhibit-fxil-pipeline-desktop.png`, `-mobile.png` | `#exhibit-8` on the flagship (the `fxil-pipeline` exhibit) | 835 × 1013, 374 × 1322 |

**How they were taken.** With headless Edge through the DevTools protocol:
- the viewport set to 1440 px (desktop) or 390 px (mobile);
- `prefers-reduced-motion: reduce`, so the reveal animation leaves no faded sections;
- full-page captures for the four pages and element captures for the two exhibits.

Edge's `--screenshot` flag was tried first and is not usable for this, for two reasons. Headless Edge clamps the window to about 492 px, so a "390 px" capture is a 492 px layout cut off at 390. The `#exhibit-n` fragment captures also came out blank. The script that took the final set is `shoot.mjs` in the session scratchpad, outside the repository (see "Recommended next actions").

**The same script also checked 360 px.** It found no horizontal overflow (`scrollWidth` = `clientWidth` = 360) on 16 routes:
- `/`, `/work`, `/work/demo-public-flagship`, `/collections`, `/laboratory`;
- `/archive`, `/archive/demo-program`, `/record`, `/record/demo-engineer`;
- `/writing`, `/writing/demo-note-one`, `/colophon`, `/correspondence`;
- `/ask?q=demo`, `/about` and `/cv`.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| §1 Every route exists and renders without client JavaScript | Met | The smoke test: every public route and seed detail route returns 200, has no inline handlers and no `javascript:` links, and has exactly one `h1` |
| §2 Content model plus a migration | Met | `src/migrations/20261213_171205_p2_01_museum.ts` and `.json`, registered in `src/migrations/index.ts`. The up part has `CREATE TYPE` 73, `CREATE TABLE` 175, `ADD COLUMN` 53 (none `NOT NULL`), `ADD CONSTRAINT` 185, `CREATE INDEX` 483 and `CREATE UNIQUE INDEX` 6, and no `DROP`, `RENAME`, `ALTER COLUMN` or `SET NOT NULL`. Applying it with `payload migrate` was **not run**; development uses schema push. |
| §3 Ten blocks, server components with CSS Modules, on Projects, Experience and Notes | Met | `src/components/blocks/`; `tests/unit/exhibit-content.test.ts`; the flagship renders all ten (screenshot) |
| §4 Components, CSS-only motion with reduced motion, accessibility basics | Met for what was checked | One `h1` and no-JS on every route (smoke test); no 360 px overflow on 16 routes; screenshots. **Not checked:** a screen reader or an automated accessibility audit |
| §5 Import command | Met | 15 unit tests; `import.int.test.ts` (7 tests) passes in `pnpm test` |
| §7 Seed | Met | `pnpm seed`: exit 0, `organizations=4 skills=4 projects=9 credentials=6 education=1 experience=3 notes=3 decision-records=3` |
| §8 Public-data tests for every new collection | Met | `museum.int.test.ts`, 17 tests |
| §8 Inquiries tests | Met | `correspondence.int.test.ts`, 11 tests |
| §8 Import tests | Met | `import.int.test.ts`, 7 tests |
| §8 Smoke check of every route | Met | 151 of 151 on port 3100 |
| §8 `pnpm typecheck` | Met | Exit 0 |
| §8 `pnpm lint` | Met | 0 errors; 8 warnings, all unused `payload`/`req` arguments in the two generated migrations (4 from P1, 4 from P2-01) |
| §8 `pnpm test` | Met | `Test Files 14 passed (14)`, `Tests 199 passed (199)` |
| §8 `pnpm build` | Met | Exit 0; 28 of 28 static pages generated |
| §10 Contact values never in a GET response | Met | The smoke test scans every GET body (HTML and the RSC payload inside it) for 14 private values, including `curator@example.invalid` and `250700000000`; `museum.int.test.ts` checks the public data |
| §10 Email and WhatsApp only through POST: `noindex`, `no-store`, rate-limited; `form-action` adds `https://wa.me` | Met | Smoke test:<br>• `POST /correspondence/email` returns 200 with `no-store`, `noindex` and a `mailto:` link.<br>• `POST /correspondence/whatsapp` returns a 303 to `https://wa.me/<digits>`, with `noindex` and `no-store`.<br>• The sixth POST from one client gets 429, on both routes.<br>• GET returns 405 on both.<br>• The CSP is exactly `form-action 'self' https://wa.me`. |
| §10 Booking `rel="noopener"`, profiles, footer, `openTo`, `/about`, `/cv`, Experience fields, year precision | Met | Smoke checks: footer line, timezone label, `openTo` on `/` and `/correspondence`, booking `rel="noopener"`, `/cv` links and print note; the screenshots |

## Commands executed

All from the worktree root `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01` unless shown. They ran one after another.

**Before the env file existed** (each is in the earlier version of this report, `d3a887e`):
- `git worktree add`;
- the refused `Copy-Item` of the secrets;
- the first `pnpm typecheck` failure and its fix;
- `pnpm build`, stopped by "missing secret key".

**After the owner copied the env file:**

| Command | Result |
| --- | --- |
| `pnpm check-env` | `apps/web/.env.local` found. `DATABASE_URL` and `DATABASE_URL_UNPOOLED` present, both on the dev endpoint `ep-misty-violet-bgh03em4`; `PAYLOAD_SECRET` present. Presence only; no value was printed. |
| `git merge --no-ff task/P2-02-exhibits -m "merge: P2-02 flagship exhibits into P2-01 for integration"` | Clean merge, `bcaa407` |
| `pnpm exec vitest run --project exhibits` (from `apps/web`) | 1 file, 12 tests passed |
| `pnpm typecheck` (after the merge) | `✓ Types generated successfully`, exit 0 |
| `pnpm exec vitest run --project unit --project exhibits` (from `apps/web`) | First run: 1 file failed and its 15 tests were skipped. The `beforeAll` that loads `@payload-config` in `content-package.test.ts` passed the 10 s hook timeout while memory was low. The timeout is now 60 s, with a comment. Second run: 9 files passed. |
| `pnpm --filter web payload migrate:create p2_01_museum` | Exit 0, `Migration created at ...\src\migrations\20261213_171205_p2_01_museum.ts` |
| `pnpm seed` | Exit 0, `seed: synthetic demo content is in place (organizations=4 skills=4 projects=9 credentials=6 education=1 experience=3 notes=3 decision-records=3)`. The only warning was the known `pg` SSL-mode notice. |
| `pnpm test` | Exit 0, `Test Files 14 passed (14)`, `Tests 199 passed (199)`, `Duration 1161.64s` (about 19 minutes). The `ERROR: revalidatePath failed` lines come from the P1 lifecycle test's deliberate "simulated revalidation failure". |
| `pnpm exec vitest list --project integration` (from `apps/web`) | 52 tests: `access` 9, `correspondence` 11, `import` 7, `lifecycle` 8, `museum` 17 |
| `pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode build` (first build) | Build exit 0, 34 s, peak 1525 MB for the build's node processes. Free memory fell to 113 MB, and 9 samples were under 512 MB; Chrome was open. |
| `PORT=3100 pnpm start`, in the background | `GET /` with `Host: localhost:3000` returns 200 |
| `curl` of `/work/demo-public-flagship` | `id="exhibit-7"` 1, `id="exhibit-8"` 1, P2-02 caption present, "in preparation" 0 |
| `pwsh -NoProfile -File apps/web/scripts/smoke-test.ps1 -BaseUrl http://localhost:3100` | 150 passed, **1 failed**: the footer line. React writes `<!-- -->` between adjacent text pieces, so the regex did not match the raw HTML. The check now removes those separators before matching. The rule it checks is unchanged. Rerun: 151 of 151. |
| Edge `--screenshot` captures (scratchpad `screenshots.ps1`) | 12 files saved, but not usable: the mobile captures were cut off, and the exhibit captures were blank (see "Screenshots") |
| `node shoot.mjs http://localhost:3100 <worktree>\.scratch\screenshots` (scratchpad) | 12 captures. Reviewing them showed one cosmetic fault in the footer: "reserved.· Example City", with no space before the separator. Fixed in `layout.tsx` and `layout.module.css`. |
| Stopping the server (its own background task) | Port 3100 free |
| `measure.ps1 -Mode build` (final build, with the footer fix) | Build exit 0, 27 s, peak 1119 MB for the build's node processes; free memory at least 522 MB throughout |
| `PORT=3100 pnpm start`, in the background | 200 |
| `smoke-test.ps1 -BaseUrl http://localhost:3100` (final) | **151 passed, 0 failed**, `all checks passed`, exit 0 |
| `node shoot.mjs ...` (final) | 12 screenshots saved; 16 of 16 routes pass the 360 px check; exit 0 |
| Stopping the server (its own background task) | Port 3100 free |
| `pnpm typecheck` (final tree) | `✓ Types generated successfully`, exit 0 |
| `pnpm lint` (final tree) | `✖ 8 problems (0 errors, 8 warnings)`, exit 0 |
| `git commit` | The pre-commit guard passed (see the commit) |

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Unit (8 files) | Yes | 135 | 0 | |
| Exhibits, P2-02 (1 file, new Vitest project) | Yes | 12 | 0 | |
| Integration, P1 files: `access` 9, `lifecycle` 8 | Yes | 17 | 0 | |
| Integration, new: `museum.int.test.ts` (public data for every new collection and global) | Yes | 17 | 0 | |
| Integration, new: `correspondence.int.test.ts` (Inquiries, honeypot, rate limit, POST channels) | Yes | 11 | 0 | |
| Integration, new: `import.int.test.ts` (dry run, private drafts for new records, idempotence, output, unsourced metric, published record keeps its visibility, media) | Yes | 7 | 0 | |
| **`pnpm test` total** | Yes | **199** | 0 | |
| Smoke test (`smoke-test.ps1`, final build) | Yes | 151 | 0 | |
| 360 px overflow (16 routes) | Yes | 16 | 0 | |
| `payload migrate` applied to a database built from the P1 migration | No | | | Development uses schema push. The migration's content was checked by reading it. |
| Screen reader or automated accessibility audit | No | | | Not part of the gates |

`pnpm test` prints totals only. The split by project uses the separate runs above: unit 135 and exhibits 12, plus integration 52 from `vitest list`. 135 + 12 + 52 = 199.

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
  - the migration `src/migrations/20261213_171205_p2_01_museum.ts` and `.json`
  - unit and integration tests
  - `docs/content/content-package.md`, this report
- **Modified:**
  - the existing collections, `options.ts`, `fields/content.ts`, `SiteSettings.ts`, `payload.config.ts`, `payload-types.ts`
  - `src/migrations/index.ts`, generated by Payload
  - the existing pages and layout
  - `tokens.css`, `global.css`
  - `next.config.ts`, `tsconfig.json`
  - `vitest.config.mts`: now has the `exhibits` project
  - `smoke-test.ps1`, the seed
  - the P1 integration tests and helpers
  - both `package.json` files (scripts only)
  - docs:
    - `README.md`, `resource-pipeline.md`, `content-model.md`, `local-development.md`
    - `project-status.md`: the P2-01 row only
    - the strategic assessment, the education template
- **From the P2-02 merge** (not authored here): `apps/web/src/exhibits/**` and `docs/reports/P2-02-report.md`.
- **Removed:** none.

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
- **The exhibits switch.** `@exhibits-entry` resolves at build time:
  - to `src/exhibits/index.ts` when it exists, otherwise to a fallback;
  - it is set in `turbopack.resolveAlias` and in `vitest.config.mts`;
  - `src/server/exhibits-entry.d.ts` declares the contract for TypeScript.
- **Import of globals** (section 10): always a draft, and for every global the output gives field names only, not just for Contact.
- **Block ids are positional.** On a project page the blocks are `#exhibit-1`, `#exhibit-2` and so on. The seed flagship's two interfaceStudy blocks are `#exhibit-7` and `#exhibit-8`.

## Owner decisions applied in this round

- **Import visibility.** When the import updates an existing record, it keeps that record's current visibility (it does not write the field). Only newly created records are private. It still never publishes.
  - The change is in `src/import/content-package.ts`.
  - The integration test `a published record only gains a new draft version, which keeps its visibility` expects `{ _status: 'draft', visibility: 'public' }` on the latest version.
  - The docs now say the same: `content-package.md`, `local-development.md`, `content-model.md` and the CLI comment.
- **Exhibits in the seed.** The seed flagship shows `axiis-console` and `fxil-pipeline` through two interfaceStudy blocks. They replace the single placeholder block.

## Deviations from the task

- **Media are placeholders** (figure, portrait, organisation logo) until P1-05 serves media publicly, as section 1 and the P1-01 limitation imply.
- **The screenshot method.** The final screenshots were not taken with Edge's `--screenshot` flag but with a small DevTools-protocol script, because the flag cannot produce a true mobile width (see "Screenshots"). The browser is still headless Edge.
- **Two fixes found by running the gates:**
  - the smoke test's footer check now ignores React's `<!-- -->` separators;
  - a cosmetic footer fix: a space before the separator.

  Neither loosens a check.

## Security and privacy notes

- **No private folder was opened.** No file in `owner-resources/`, `content-workbench/` or `secrets/` and no `.env*` file was read. The owner copied the env file. `pnpm check-env` prints presence only.
- **Contact values.**
  - `publicEmail` and `whatsappNumber` have owner-only field access, and the public-data module never selects them.
  - `channels.ts` reads them with `overrideAccess`, one field at a time, from the published version only, and only for the two POST routes. Their answers are `no-store` and `noindex`.
  - The smoke test confirmed that no GET response carries them.
- **The CSP change** is exactly `form-action 'self' https://wa.me`. Nothing else in the CSP changed (smoke: `script-src 'self'` with no `unsafe-inline` or `unsafe-eval`, `frame-ancestors 'none'`, admin nonce).
- **Import output** names files, record positions and field paths, never values. A unit test checks this with a marker value.
- **No new runtime or development dependency.** `pnpm-lock.yaml` is unchanged.
- **The database.** The seed and the integration tests ran against the dev branch endpoint `ep-misty-violet-bgh03em4`. The integration tests use throwaway `test_` schemas.

## Problems encountered

- **The secrets copy was refused** in the first session. The owner then copied the file.
- **`next typegen` failed on a two-target tsconfig path.** Fixed in `5023fc4` by moving the switch to `turbopack.resolveAlias` plus a `.d.ts`.
- **The first smoke-test draft** checked for "no `<script>` element". That would fail on every page: Next.js always emits its script tags, and the CSP blocks them. The check is now "no inline event handlers and no `javascript:` links".
- **A flaky unit hook.** Under memory pressure, loading `@payload-config` in `content-package.test.ts` took longer than Vitest's 10 s hook timeout. The hook now has 60 s.
- **Low memory.** During the first build, free memory fell to 113 MB with Chrome open. The build still passed. The second build stayed above 512 MB.
- **Edge's `--screenshot` flag** cannot emulate a phone width and left the fragment captures blank, so a DevTools-protocol script replaced it.

## Known limitations

- **No hydration** until P1-04, as in P1-01. With hydration, P1-04 could add:
  - filters that apply without a page load;
  - a print button on `/cv`;
  - copying the email address after the POST;
  - a table of contents that highlights the current section.

  None of these is needed for the pages to work.
- **The rate limit** is per process and resets when the server restarts.
- **The `@exhibits-entry` switch is decided at build time.** A fresh build, or a restart of `pnpm dev`, picks up a change to whether `src/exhibits/index.ts` exists.
- **The migration was generated but not applied with `payload migrate`.** Development uses schema push, so whether it applies cleanly to a database built only from the P1 migration is **Unverified**.
- **Exhibit heading levels** nest an `h2` inside the block's `h2` section (see "Integration with P2-02").

## How to view it locally

From the worktree root `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01`, in PowerShell, one after another. The build takes about 30 to 60 seconds:

1. `pnpm build`
2. `$env:PORT = 3100; pnpm start`. Leave it running.
3. Open `http://localhost:3100/`. The flagship with both exhibits is at `http://localhost:3100/work/demo-public-flagship#exhibit-7`.
4. Press Ctrl+C in that window to stop the server.

## What the verifier should check first

1. **Contact values in GET responses.** Neither `curator@example.invalid` nor `250700000000` may appear in any GET response, including `/cv`, `/correspondence` and the RSC payload inside the HTML. The smoke test scans the whole body.
2. **Import of existing records.** An update must keep the record's visibility, and a new record must be private (`import.int.test.ts`).
3. **The migration** `20261213_171205_p2_01_museum.ts`. It should be additive only. Ideally apply it to a fresh branch database that has had the P1 migration.
4. **`apps/web/next.config.ts`:** the alias, and that the CSP change is limited to `form-action`.
5. **`src/server/public-data/`:** every new `select`, and the `assertPublic` and `publicRelation` checks.

## Recommended next actions

- P2-02 or a follow-up: let the exhibits take a heading level, so an exhibit inside an interfaceStudy block starts at `h3`.
- Decide whether to commit a screenshot script (the DevTools-protocol script used here) under `apps/web/scripts/`, so screenshots can be reproduced. It is not committed, because this task did not ask for it.
- At P1-04, decide the rate-limit store, and the script-hash CSP that would allow hydration.
- Apply the migrations with `payload migrate` on a fresh Neon branch before the first deployment.
