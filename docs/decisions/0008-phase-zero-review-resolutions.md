# ADR-0008: Phase Zero review resolutions

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-10 |
| Decider | Lead architect, under the owner's delegated authority (owner message of 2026-12-10, 23:31 +02:00: "you are on lead") |
| Inputs | P0-03 independent challenge by Codex (findings F01 to F11 and three questions); P0-01 report (`docs/reports/P0-01-report.md`) |
| Amends | ADR-0002 (status), ADR-0003, ADR-0004, ADR-0005, ADR-0006, ADR-0007, content model, security baseline, roadmap |

## Context

Codex's read-only challenge of Phase Zero raised 3 blockers, 7 major findings and 1 minor finding, plus three questions. The architect re-checked the external facts on 2026-12-10:

- **Cloudflare Workers.** The Worker size limit is now 64 MiB uncompressed on every plan; the compressed limit was removed (Cloudflare changelog, 2026-09-04). The startup limit is 1 second (changelog, 2025-10-10). ADR-0004's "10 MB bundle" figure is out of date.
- **Neon Free plan.** 100 CU-hours of compute per project per month; scale to zero after 5 minutes, fixed on the Free plan. Anything that queries the database every 5 minutes or more often keeps the compute awake (Neon FAQ, November 2026). A 0.25 CU compute kept awake for 30 days uses 180 CU-hours.
- **Payload and Next.js.** Payload 3.73.0 (2026-01-23) added Next.js 16 support and requires Next.js 16.2 or later.
- **Payload Local API.** It skips access control unless `overrideAccess: false` is passed.
- **P0-01 execution.** P0-01 ran each guard case on its own with `git add -f` (P0-01 report, E14), so the masking risk in F01 did not occur in that run. The size check, however, reads the working-tree file, not the staged blob (`.githooks/pre-commit`, line 51).

## Decisions

### R1. Privacy guard (F01): accepted
- Amended by ADR-0009 C1
- The hook measures the size of the **staged blob** (`git cat-file -s ":<path>"`), not the working-tree file.
- `tools/guard/test-guard.sh` becomes the standing evidence for the guard. It runs every case in a fresh throwaway repository under `.scratch/`, stages with `-f`, asserts the exit code **and** the expected diagnostic line, includes positive controls, and includes a case where the staged file is large but the working-tree copy is small.
- Any change under `.githooks/` must pass the harness, and the verifier runs it again.

### R2. Public data access (F02): accepted, binding for P1-01
- One server-only module is the only path from the database to anything public: pages, page metadata, sitemap, feeds, structured data, the search index, and the assistant's index and answers. Location: `apps/web/src/server/public-data/`.
- Every call in it passes `overrideAccess: false` with no user, selects an explicit allow-list of public fields, limits relationship depth, and re-checks eligibility (published **and** public) on every returned record and every populated relationship before returning.
- Code under the public route group may not import Payload or the Payload config directly. An automated test fails if it does.
- Tests seed private related records and private fields and prove that neither appears in any public consumer.

### R3. Withdrawal deadlines (F03 and question 1): accepted
When the owner unpublishes a record or makes it private:

| Surface | Deadline |
| --- | --- |
| Search results, assistant answers and citations | Immediate. Eligibility is re-checked against the database when the response is built. |
| Public pages (HTML) | Target 60 seconds through on-demand revalidation. Hard ceiling 5 minutes through cache lifetime. |
| Public media | Hard ceiling 5 minutes. Media is served through a route that checks eligibility, CDN caching is at most 5 minutes, and withdrawal triggers a purge. |

- Background jobs carry the record's version. A job for an older version, or for a record that is no longer eligible, does nothing. A delayed job cannot republish anything.
- Tests withdraw a record while an indexing or purge job is failing and still meet these deadlines.

### R4. Admin boundary and recovery (F04 and question 2): accepted
- Amended by ADR-0009 C3 (runbook due before G3)
- The admin interface and Payload's REST and GraphQL endpoints answer only on the admin host. On the public host, `/admin` and `/api/*` return 404, except for an explicit allow-list of public endpoints. GraphQL stays disabled until there is a need for it.
- In production, the origin validates the Cloudflare Access token on privileged routes (signature, audience and expiry), in addition to Payload's own login. Locally, the admin host is `localhost`.
- **Recovery owner: Prince.** A recovery runbook is written before G4 (launch). It covers:
  - Access login by one-time code sent to his email, so that email account must have two-step verification;
  - resetting the Payload owner account with a local command that has database credentials;
  - the database: Neon point-in-time restore within the plan's history window, plus a weekly encrypted export held by the owner once real content exists;
  - media: rebuilt from `owner-resources`, which remains the source of truth.
- Targets for v1: data loss of at most 24 hours; recovery within 48 hours.

### R5. Gates and review records (F05): accepted
- Hosting measurements belong to P1-04 only. P1-01 measures the laptop only.
- G1 needs only ADR-0007's token and CSS decisions. Confirming the motion approach moves to G2.
- Every review report names the exact commit it reviewed. If the branch moves before merge, the verifier reviews the difference.
- Merges into `main` are run by the owner, with commands from the architect, after the verifier's verdict.

### R6. Hosting baseline and database budget (F06): accepted
- Plain Node (`next start`) is the reference runtime. Cloudflare Workers through OpenNext remains an option that P1-04 has to earn with measurements.
- The Workers figures are corrected as in Context. Registrar renewals follow the registry's wholesale price and can rise, so the cost model shows a range.
- No process may query the database on a schedule more often than every 30 minutes. Scheduled publishing is deferred until a design that does not poll is chosen.
- The Neon development branch is capped at 0.5 CU. Compute use is checked weekly in the Neon console. If the project passes 70 CU-hours in a month, development moves to a local PostgreSQL.

### R7. Content Security Policy and caching (F07): accepted
- Public pages stay statically generated or incrementally regenerated. Their CSP uses hashes, not nonces. P1-01 must show a strict CSP on one cached public page (for example through Next.js Subresource Integrity support). If it cannot, it reports the gap and proposes the fallback.
- Admin and preview responses use per-request nonces, are rendered dynamically, and are never cached (`Cache-Control: no-store`).

### R8. Assistant scope and spend (F08): accepted, amends ADR-0005
- v1 ships L0 (search) and L1 (owner-approved answers) only.
- L2 and L3 (graph lookups and model answers) ship only after the evaluation set shows a measured gain, and only with:
  - sentence-level claim support: a sentence without a supporting cited passage is removed, or the answer is refused;
  - atomic budget reservation: the worst-case cost is reserved before the model call and settled afterwards.
- Stored questions are kept to a minimum: truncated, without IP addresses, deleted after 30 days.

### R9. Content model (F09): accepted
- v1 visibility is `public | private`. `unlisted` is deferred.
- Visibility propagates:
  - a public record's relationship to a private record is left out;
  - counts and metadata are computed from the public projection only;
  - withdrawing consent makes a record private.

### R10. Windows and memory (F10 and question 3): accepted
- Every command in documentation and task files names its shell. PowerShell commands use `curl.exe`, never the `curl` alias.
- Development runs natively on Windows with Node 24 (decision D-04: no WSL, no Docker). Adapter builds and browser test runs move to Linux CI later.
- Laptop budgets for P1-01, measured with one agent and one browser open:
  - development server: at most 1.5 GB across all Node processes;
  - production build: at most 3.5 GB at peak;
  - `next start` when idle: at most 350 MB;
  - first response after start: within 3 seconds.

  A missed budget is reported, never hidden.

### R11. Motion (F11): accepted
Content is visible without JavaScript and without animation. Design tokens and opacity or transform transitions come first. The Motion library is added only for a measured need. `prefers-reduced-motion` is always respected.

### R12. Concurrency on the 8 GB laptop: formalizes Addendum A1.3, amends ADR-0006
At most one agent runs installs, builds, development servers or test suites at a time. A second agent may run alongside for reviews, documentation, and zero-dependency tools and their tests.

### R13. Secrets location
- Development secrets live in `PrinceHQ/secrets/`, outside Git. The owner creates them.
- Agents never open or print that folder's contents, and never copy them into a conversation. A worktree receives `apps/web/.env.local` through a file copy whose output is not displayed.
- Claude Code deny rules cover `secrets/` folders and `.env.local` files. Codex follows the same rule from `AGENTS.md`.

### R14. Tooling decisions
- D-04: native Windows.
- D-05: pnpm, installed for the user with npm, its version pinned in `packageManager`.
- gitleaks: installation approved (user scope).
- ADR-0002 is Accepted (final). ADR-0006 is Accepted, with R12.

## Consequences
- P1-01 gains: the public-data module, the admin and API host boundary, a hash-based CSP proof and the memory budgets.
- P1-01 drops: scheduled publishing, Workers measurements and `unlisted` visibility.
- ADR-0003, ADR-0004, ADR-0005 and ADR-0007 remain Proposed, with these amendments, until their gates.

## Sources
- Cloudflare, "Increased Worker size limit", changelog 2026-09-04: https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/
- Cloudflare, "Worker startup time limit increased to 1 second", changelog 2025-10-10: https://developers.cloudflare.com/changelog/2025-10-10-increased-startup-time/
- Neon, "What are the limits and quotas for Neon's Free plan?": https://neon.com/faqs/free-plan-limits-and-quotas
- Neon, "Does Neon pause inactive projects?": https://neon.com/faqs/does-neon-pause-inactive-projects
- Payload v3.73.0 release notes: https://newreleases.io/project/npm/payload/release/3.73.0
