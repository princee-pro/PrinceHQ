# P2-01: The museum. Site architecture, exhibit system and every wing

| Field | Value |
| --- | --- |
| Phase | T2, Experience |
| Implementer | Claude Code |
| Review | The lead architect reviews the diff directly (ADR-0012, light process). There is no separate verification task. |
| Branch / worktree | `task/P2-01-museum` from `main` (after the baseline) in `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01` |
| Heavy | Yes. You are the only agent that builds or runs the dev server. Use port **3100** (`$env:PORT=3100`), because the owner may run his own on 3000. |
| Expected duration | 4 to 5 hours. The laptop must stay awake and online. |
| Runs alongside | Codex P2-02, which writes only `apps/web/src/exhibits/**`. Do not create or edit anything in that folder. |

## Purpose
PrinceHQ becomes a museum of the owner's work. A visitor walks through wings, opens exhibits, follows evidence and verifies credentials.

This task builds the whole structure: routes, content model, components and the exhibit system. It uses the existing Strata tokens, and fills every wing with **synthetic demo content** clearly marked "(synthetic)". The real content arrives later through the import command you also build here.

**Section 10 records the owner's answers to the owner form (13 December 2026). It is part of this task, not optional.**

## Binding rules (unchanged)
- **Public-data boundary.** Every public read goes through `src/server/public-data/`: anonymous, explicit `select`, eligibility checked. Private fields never reach public output. Extend its tests to every new collection and field.
- **No client JavaScript on public pages until P1-04.** The public CSP blocks inline scripts, so pages do not hydrate. Every interaction must work without JavaScript:
  - `<details>`/`<summary>`, `:target`, CSS-only tabs and anchors;
  - server-rendered filters through query strings (`?discipline=ai`), GET forms and links.

  Design for that deliberately. It is a feature: fast, robust, accessible.
- **No invented facts about the owner, and no invented numbers.**
  - A metric block must carry a `source` field and is rejected if it has none.
  - Seed data is synthetic and labelled.
- **Secrets.** Copy `..\..\secrets\web.env.local` to `apps\web\.env.local` with `Copy-Item`, without displaying it. Never read it.
- **No new runtime dependencies** without a one-line justification in the report. Allowed without asking: none. SVG is drawn by hand on the server.

## 0. Records (first commit)
- Copy `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-6\ADR-0012-light-process.md` to `docs/decisions/0012-light-process.md`, and list it in `docs/README.md`.
- Copy this task file and `P2-02-flagship-exhibits.md` into `docs/tasks/`.
- In `docs/status/project-status.md`:
  - set the phase to "T2, Experience";
  - add rows for P2-01 and P2-02.

## 1. Wings and routes
| Route | Wing | Content |
| --- | --- | --- |
| `/` | Atrium | Hero (existing). Then the wings as a "floor plan": one entrance per wing, each with a specimen label, what it holds, and a live count of its exhibits. |
| `/work` | Flagship galleries | AXIIS, FXIL and PrinceHQ as three large entrances |
| `/work/[slug]` | Flagship or project exhibit | A page composed of exhibit blocks (section 3), with a table of contents and a depth ruler |
| `/collections` | Collections | Every non-flagship project as a cabinet card. Filter by discipline and status through query strings. |
| `/laboratory` | Laboratory | Concepts, experiments and research notes, with status "idea / experiment / paused" |
| `/archive` | Archive of credentials | Programmes with their courses nested beneath. Each shows the issuer, the completion date and a "Verify" link. |
| `/archive/[slug]` | Credential exhibit | What it covered (syllabus topics), the skills it evidences (linked), the verification link, the related projects |
| `/record` | The Record | Interactive timeline. Bands per year; lanes for education, work, credentials and projects. Filter and zoom through query strings and anchors. |
| `/record/[slug]` | Role or education detail | Case study blocks, organisation link and monogram, period, engagement type, methods, stack |
| `/writing`, `/writing/[slug]` | Writing | Essays and notes (collection `Notes`) |
| `/colophon` | Colophon | How the site is built: the AI engineering team, the governance, a selection of decision records (content from the CMS) |
| `/correspondence` | Correspondence | Contact form (server action; stored in a private `Inquiries` collection; anti-spam honeypot and rate limit; no email yet), plus the public profiles chosen by the owner |
| `/ask` | Ask the record | GET search across published-and-public records (title, summary, body text); results with excerpts and links. No AI model yet. |

Navigation: a persistent header with the wings, and a footer with the profiles. Every page carries a depth ruler showing where it sits (Atrium, then a wing, then an exhibit).

## 2. Content model additions (Payload)
- **Projects.**
  - Add `blocks` (section 3), `discipline` (relationship to Skills disciplines), `period` (start and end, month precision optional), `role`, `stack` (relationship to Skills), `links` (label, URL, kind: repository, live, documentation).
  - Add `gallery` (choice: flagship, collection or laboratory).
- **Credentials.**
  - Add `syllabus` (array of topics), `skills` (relationship), `verifyUrl`, `completedOn` (date), `exhibit` (boolean).
  - The credential ID stays private unless `publishCredentialId`.
- **Experience.**
  - Add `engagementType`: employment full-time, employment part-time, contract or freelance, internship, programme or simulation, self-directed project.
  - Add `orgUrl`, `period` (with `precision`: month or year), `location`, `mode` (remote, on-site, hybrid), `titles` (array), `blocks` (case study).
- **Education.**
  - Add `level` (secondary, bachelor, other), `programme`, `faculty`, `modules` (array), `roles` (array, for example class representative), `period` (with precision).
- **New collections.**
  - `Notes`: title, slug, summary, body, tags, drafts, visibility.
  - `Inquiries`: private, never publicly readable. Fields: name, email, organisation, inquiry type, message, created at.
  - `DecisionRecords`: number, title, status, summary, body (for the Colophon).
- **Globals.** `Wings`: intro text and specimen label for each wing, so the owner edits them in the admin.

Every new collection gets the same rules as before:
- drafts and versions;
- `visibility` (default private) and `verification`;
- private `sources` and `internalNotes`;
- anonymous read only when published and public.

Generate a migration.

## 3. The exhibit system (blocks)
Server components, each with a CSS Module, styled with Strata tokens:

| Block | What it renders |
| --- | --- |
| `narrative` | Rich text with a drop-cap option and a pull quote |
| `specimen` | Monospace metadata grid: ID, period, status, discipline, stack |
| `diagram` | Nodes and edges (JSON: nodes with id, label, group; edges with from, to, label) drawn as server-rendered SVG in a layered layout. Groups are coloured by token. A text alternative lists every node and edge. |
| `pipeline` | Ordered stages with status (done, in progress, planned, not authorised) and a short description each. Horizontal on wide screens, vertical on narrow ones. |
| `principles` | Numbered principles or constraints, each with a one-line rationale |
| `figure` | Media plate with caption and credit, and a label "Interface study (reconstruction)" when flagged |
| `interfaceStudy` | Renders `getExhibit(key)` from `@/exhibits` **only if that module exists at build time**. Otherwise it renders a labelled placeholder plate. Implement it with a small server-side registry file of your own, `src/server/exhibit-registry.ts`, that P2-02's components will be wired into later. Do not create `src/exhibits/`. |
| `metrics` | Number, unit, label and a **required** `source` (URL or document). Rejects entries without a source. |
| `evidence` | List of links to repositories, documents, verification pages and decision records |
| `timeline` | Dated entries within one exhibit |

The admin offers these blocks on Projects, Experience and Notes.

## 4. Components and craft
- **Reusable pieces:** `SpecimenLabel`, `DepthRuler`, `ExhibitHeader`, `WingEntrance`, `CabinetCard`, `VerifyLink`, `OrgMonogram` (initials in a square; no third-party logos), `Plate`, `HairlineRule`.
- **Motion:** CSS only, calm. Reveal on scroll with `animation-timeline: view()` where supported, and content visible without it. `prefers-reduced-motion` always respected.
- **Accessibility:**
  - landmarks, one `h1` per page, a skip link;
  - focus styles;
  - contrast checked against the tokens;
  - every SVG has a title and a text alternative.
- **Responsive:** from 360 px wide upwards.

## 5. Content import command
`pnpm import:content <folder>`, in `apps/web/scripts/import-content.ts`, using the Local API.

**Input.** The command reads a content package:
- `package.json` (manifest: version and list of files);
- `*.json` records, one per document, with `collection`, `slug` and fields;
- an optional `media/` folder with files referenced by name.

**Behaviour.**
- **Matching:** it upserts by `collection` and `slug`.
- **Status on import:** it always writes **drafts with visibility private**. It never publishes and never touches `_status` of an existing published record, except to create a new draft version.
- **Media:** media are uploaded with metadata stripped.
- **Dry run:** `--dry-run` prints what would change.
- **Validation:** it fails on unknown fields, missing required fields, or `metrics` without a source.
- **Reporting:** it prints counts only, plus slugs with `--verbose`.

**Format.** Document the package format in `docs/content/content-package.md`, with one complete example package of synthetic data under `apps/web/content-examples/`.

## 6. Documentation corrections (owner instruction, 12 December 2026)
An incorrect education entry was found. Remove every mention:

| File | Change |
| --- | --- |
| `docs/content/resource-pipeline.md` | Delete line 61 (the incorrect item). |
| `docs/vision/03-stage-1-strategic-assessment.md` line 61 | Correct the education line. [An earlier education entry stood here. The owner withdrew it on 2026-12-23; see ADR-0018.] |
| Same file | Delete the sentence about the incorrect entry. |
| Same file | In the checklist, delete the clause about the incorrect entry. |
| `templates/resource-kit/_templates/education.md` line 6 | Use the example "Bachelor's degree in Software Engineering". |

Historical reports and task files stay as they are. Then a search for the incorrect entry may list only `docs/reports/` and `docs/tasks/`.

## 7. Seed
Update `pnpm seed`. It must stay synthetic and labelled, and must cover every wing and block type:
- one flagship with every block;
- a credential programme with three courses;
- two experience entries of different engagement types;
- one education entry with modules;
- two notes;
- three decision records;
- wing intros.

## 8. Tests and gates
- **Public-data tests** for every new collection: draft hidden, private hidden, private fields absent, private relation dropped.
- **Inquiries:** anonymous REST create is refused; the server action stores the inquiry; the honeypot rejects; the rate limit applies.
- **Import command:** dry run writes nothing; import creates private drafts; re-import is idempotent; a metric without a source is rejected.
- **Smoke checks** for every route listed in section 1: 200, no private field values, and the page works without JavaScript.
- **Gates:** `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` all pass.

## 9. Report and stop
- Write `docs/reports/P2-01-report.md`. Include the route map, the block list, screenshots taken with headless Edge (desktop and mobile widths for `/`, `/work/<flagship>`, `/record` and `/archive`), saved under the worktree's `.scratch/`, plus gate results.
- Commit in milestones. Do not merge or push.
- Finish with a five-line summary and the commands the owner uses to view it, on port 3100.

## 10. Owner decisions (13 December 2026)
The owner answered the owner form. Build the structure for each item below, with synthetic seed values. The real values arrive later through the import command.

**Records.** In `docs/status/project-status.md`, record these decisions:

| Decision | Outcome |
| --- | --- |
| D-07 | Private GitHub repository on the owner's account `princee-pro`, created at G3. No remote before then. |
| D-08 | The owner is buying the domain at Cloudflare Registrar. The name is recorded once it is bought. |
| D-09 | Hosting on free tiers only: $0 a month. Domain: up to $15 a year. |
| D-10 | Strata |
| D-11 | The owner's own positioning line (content) |
| D-12 | Alignvate is shown as the owner's initiative. |
| D-13 | All rights reserved |
| D-14 | No fixed launch date |

**Contact (Correspondence).**
- **`Contact` global.** Fields:
  - `publicEmail` and `whatsappNumber` (digits only). These two are **never** part of any public `select`.
  - `bookingUrl` and `bookingLabel`.
  - `timezoneLabel` (for example "Kigali · UTC+2").
  - `openTo` (array of short lines) and `showOpenTo` (boolean).
- **Email and WhatsApp.** Both are reachable, but neither ever appears in the HTML of a GET response. On `/correspondence`, each is a plain `<form method="post">` button:
  - `POST /correspondence/email` returns a small server-rendered page with the address and a `mailto:` link, with `noindex` and `Cache-Control: no-store`.
  - `POST /correspondence/whatsapp` answers 303 to `https://wa.me/<digits>`. Chrome applies the CSP `form-action` directive to redirects, so add `https://wa.me` to `form-action` in the public CSP (`next.config.ts`). Change nothing else in the CSP.
  - Both are rate-limited like the inquiry form, and both work without JavaScript.
- **Booking link.** It renders as a quiet link using `bookingLabel` (seed: "Book a 30-minute conversation"), with `rel="noopener"`.
- **Profiles.** Use a `Profiles` global, or extend the existing profiles field if P1-01 has one:
  - fields: `network`, `url`, `placements` (multi-select: header, footer, contact) and `order`;
  - the header, the footer and Correspondence each show their own placements;
  - an entry with an empty URL never renders;
  - render them as small-caps typographic labels, with no brand logo files.
- **Footer.** "© <year> <ownerName>. All rights reserved.", followed by the timezone label. `ownerName` comes from a `Site` global.
- **Availability.** When `showOpenTo` is on, the Atrium hero and Correspondence show the `openTo` lines as a quiet specimen label.

**About room.** Add `/about` ("The Maker"), linked from the Atrium floor plan and the footer:
- **Content:** a third-person narrative (blocks), location, languages with levels, and interests, all from an `About` global.
- **Portrait.** A portrait plate from a Media relation `portrait` on that global.
  - When it is empty, show a monogram plate.
  - Render it in black and white with CSS `filter: grayscale(1)`. Uploads already strip metadata.
  - The owner has approved publishing his portrait. The image arrives later.

**CV page.** Add `/cv`: a print-ready curriculum vitae built only from published Education, Experience, Credentials, Skills and the public `Contact` fields.
- It has a print stylesheet: A4, no navigation, hairline rules.
- It can never contain a phone number or a street address.
- It has a short "Print or save as PDF" note.
- Link it from `/record` and `/correspondence`.

**Experience additions.**
- `orgLogo` (optional Media): render it when set, otherwise `OrgMonogram`. The architect adds a logo only where the company's brand rules allow it.
- `referencesOnRequest` (boolean): renders "References available on request."
- `confidentiality` (optional public text): renders a short note under the case study.
- A period with year precision renders years only.

**Import.** The import command also accepts global records shaped `{ "global": "<slug>", ...fields }`.
- It writes drafts where the global has drafts, and writes directly otherwise.
- For the `Contact` global it prints field names only, never values.

**Tests.**
- Seed the contact fields with synthetic values `curator@example.invalid` and `250700000000`. No GET response from any public route may contain either value. This includes `/cv` and `/correspondence`.
- Both POST routes work without JavaScript, are rate-limited, and send `noindex`.
- Add smoke checks for `/about` and `/cv`.

## Stop conditions
- A requirement cannot work without client JavaScript: build the no-JavaScript version and record what P1-04 will add.
- Free memory below 0.5 GB twice during a build.
- Anything needing an account, a payment or a new service.
