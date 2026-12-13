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

## Schema evolution
- Schema changes are code (Payload collections) plus generated migrations, reviewed like any other change, and run by one task at a time (a shared hot file).
- Every migration is tested on a copy of the database before production. Rollback steps are written in the task report.

## Import and export
- **Import:** approved content from `content-workbench/approved/` goes through a CLI that writes drafts, never published records.
- **Export:** a full JSON, Markdown and media-manifest export is available from the control center (owner only) and runs nightly into backups.
