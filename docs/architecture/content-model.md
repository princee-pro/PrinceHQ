# Content model (preliminary)

**Status:** Proposed, amended by ADR-0008 (R6, R9). It is refined in T2, after P1-01 proves the relationship and access patterns.

## Principles
1. **Enter once, reuse everywhere.** Timelines, skill pages, counts and indexes are derived, never typed in by hand.
2. **Typed relationships.** Each relationship is stored once and shown from both sides.
3. **Private by default.** New and imported records start as `draft` with visibility `private`.
4. **State and visibility are separate.** State is `draft → published → archived`. The `scheduled` state is deferred until a design that does not poll the database is chosen (ADR-0008 R6). Visibility in v1 is `public | private`; `unlisted` is deferred (ADR-0008 R9).
5. **Honest status fields.** Project, research and education records carry a status from a fixed list. The site never upgrades "in progress" to "completed".
6. **Every fact can carry its source.** An internal `sources` field records which owner resource supports the fact. It is never shown publicly.
7. **Visibility propagates (ADR-0008 R9).**
   - A public record's relationship to a private record is left out.
   - Counts and metadata are computed from the public projection only.
   - Withdrawing consent makes a record private.

## Record types (collections)

| Group | Type | Notes |
| --- | --- | --- |
| Identity | Profile (single record) | Name, positioning line, story, location (city level), now-focus |
| | Organization | Employers, issuers, institutions |
| | Person | Collaborators, shown only with consent |
| Work | Project | `tier`: flagship / standard / lab. Status: concept, prototype, alpha, in use, paused, completed, archived. Canonical-domain field for flagships. |
| | Milestone, Release, Journal entry, Decision record | Children of a project. Drive the flagship sub-sections. |
| Knowledge | Research program | Questions, method, status (idea, ongoing, working paper, completed, published, paused) |
| | Publication | Body in portable Markdown (maths, code, tables, figures, footnotes, citations). Links to a research program and projects. |
| | Document | A downloadable file with visibility |
| Learning | Education | Status: in progress, coursework completed, graduated, discontinued |
| | Credential | Program or single credential. `parent` for courses inside a program. Credential ID with its own publish flag. Verification URL. |
| Career | Experience | Role at an organization. Confidentiality flag on the organization name. |
| | Achievement | Evidence link |
| Taxonomy | Discipline (fixed set of about 6), Skill, Topic | Skills link to evidence. No percentages. |
| Site | Navigation, Homepage composition, Announcement, Settings, Assistant briefing | Singleton or global configuration, with revisions |
| Operations | Inquiry, Redirect, Media | Inquiries are never public |

## Key relationships
```
Course ──part of──► Credential(program) ──covers──► Skill ◄──demonstrates── Project
Education ──develops──► Skill ◄──applies── Experience        Skill ──belongs to──► Discipline
Publication ──reports on──► Research program ◄──part of── Project
Credential ──issued by──► Organization ◄──at── Experience / Education
Project ──has──► Milestone / Release / Journal entry / Decision record
```

## Derived views
| View | Derived from |
| --- | --- |
| Timeline | All dated records flagged for the timeline, weighted by significance |
| Skill evidence page | Credentials, projects, experience, education and publications linked to the skill |
| Counts (homepage, landings) | Queries over the published and public projection (ADR-0009 C4) |
| Search index, assistant index, sitemap, feeds, structured data, social preview images | Published and public projection, rebuilt by publish jobs (ADR-0009 C4) |

## As implemented (P1-01, extended in P2-01)

The table above is the long-term model. This is what exists in `apps/web/src` today. Every collection except Inquiries has drafts, `visibility` (private by default), `verification` and the internal `sources` and `internalNotes` fields, which only the logged-in owner can read.

| Collection | P2-01 fields (beyond title, slug and the common fields) |
| --- | --- |
| Projects | `gallery` (flagship, collection, laboratory), `labStatus` (idea, experiment, paused), `tier`, `status`, `discipline` (several), `role`, period, `summary`, `body`, `cover`, `skills`, `stack`, `organizations`, `links`, `blocks` |
| Rooms (ADR-0021) | `project`, `slug` (unique in its project), `order`, `navLabel`, `lede`, `state`, `drawing`, `blocks` (with `layers`, `decisions`, `table`, `standings`, `material`, `turns`, `questions`). Public only while its project is |
| Materials (ADR-0024) | `kind`, `project`, `summary`, `version`, `versionDate`, `facts`, `contents`, `limits`, `terms`, `file`, three checks, `offerDownload`, the checked fingerprint. The block `material` presents it |
| Files (ADR-0024) | The upload and its `sha256`. Private: no public read exists; the only way out is `/downloads/<material>` |
| Words, explained (global, S6-C) | `words`: `word`, `also`, `plain`. A project page lists the ones its own text uses; `/words` lists all, with the pages that use them |
| CV (S6-D) | No record of its own. `projects.cvLine` puts a project on it, `education.showOnCv` a school, `profile.cvSummary` is its paragraph. The rest comes from the records |
| Credentials | `kind` (program, course, single), `parent`, `issuer`, `status`, `completedOn`, `credentialId` with `publishCredentialId`, `verificationUrl`, `exhibit` (own page in the Archive), `syllabus`, `skills`, `relatedProjects` |
| Experience | `role`, `engagementType`, `organization` with `organizationConfidential`, `orgUrl`, `orgLogo`, period, `location`, `mode`, `titles`, `summary`, `methods`, `stack`, `blocks`, `confidentiality`, `referencesOnRequest` |
| Education | `level`, `programme`, `faculty`, `institution`, `status`, period, `modules`, `roles` |
| Organizations | `name`, optional `slug`, `website` |
| Skills | `name`, `discipline` |
| Notes | `kind` (essay, note), `publishedOn`, `summary`, `body`, `blocks`, `tags` |
| Decision records | `number`, `decisionStatus` (proposed, accepted, superseded), `summary`, `body` |
| Inquiries | `name`, `email`, `organisation`, `inquiryType`, `message`. No drafts and no visibility; nobody can create one through the API, only the Correspondence form's server action. Never public. |

A **period** is `startDate`, `endDate` (empty while ongoing) and `periodPrecision` (month or year; year precision shows years only). Slugs are optional on Credentials, Experience, Education and Organizations: a record without one has no page of its own.

| Global | Fields |
| --- | --- |
| Profile | `name`, `positioningLine`, `nowLine`, `location` |
| Site settings | `siteName`, `ownerName` (used in the footer), `description`, `footerNote` |
| Wings | A label and an intro per wing; the Colophon's team and governance lines |
| Contact | `publicEmail` and `whatsappNumber` (owner-only fields, reached only through the two POST routes, never in a GET response), `bookingUrl`, `bookingLabel`, `timezoneLabel`, `openTo` lines with `showOpenTo` |
| Profiles | Entries of `network`, `url`, `placements` (header, footer, contact) and `order`. An entry without a valid URL never renders. |
| About | `portrait`, `blocks`, `location`, `languages`, `interests` |

**Exhibit blocks** (`apps/web/src/blocks/exhibit-blocks.ts`), offered on Projects, Experience, Notes and About: narrative, specimen, diagram, pipeline, principles, figure, interfaceStudy, metrics, evidence and timeline. A metric is rejected on publish without a `source`, and a diagram's graph is checked. The public-data module drops an unsourced metric, an invalid diagram, an unknown interface-study key, an unsafe evidence URL and a private image.

## Schema evolution
- Schema changes are code (Payload collections) plus generated migrations, reviewed like any other change, and run by one task at a time (a shared hot file).
- Every migration is tested on a copy of the database before production. Rollback steps are written in the task report.

## Import and export
- **Import:** approved content from `content-workbench/approved/` goes through a CLI that writes drafts, never published records. Implemented in P2-01 as `pnpm import:content <folder>`: drafts only (new records private, existing records keep their visibility), upsert by slug, idempotent, see `docs/content/content-package.md`.
- **Export:** a full JSON, Markdown and media-manifest export is available from the control center (owner only) and runs nightly into backups.
