# Backlog: next assignments after Gate G0

These are briefs, not assigned tasks. The architect turns each into a full task file, using the template, once G0 passes and P0-01 has supplied the real environment facts.

**Update (P0-04, ADR-0008):** P1-01 and P1-02 now have task files, `tasks/P1-01-app-foundation.md` and `tasks/P1-02-content-inventory-cli.md`, which replace their briefs below. P1-04 owns all hosting measurements; P1-01 measures the laptop only (ADR-0008 R5). Scheduled publishing is deferred until a design that does not poll the database is chosen (ADR-0008 R6).

| ID | Title | Implementer → Verifier | Risk | Depends on | Same time as |
| --- | --- | --- | --- | --- | --- |
| P1-01 | Architecture POC: Payload 3 and Next.js 16 on PostgreSQL, locally (task file: `tasks/P1-01-app-foundation.md`) | Claude Code → Codex | R2 | G0; P0-01 Verified | P1-02 (ADR-0008 R12: P1-01 is the only heavy agent; P1-02 has no dependencies) |
| P1-02 | Content inventory CLI (zero dependencies) (task file: `tasks/P1-02-content-inventory-cli.md`) | Codex → Claude Code | R2 | G0 | P1-01 (disjoint scope) |
| P1-03 | Review-packet script | Either agent (R1) | R1 | P1-02 merged | Anything else |
| P1-04 | Hosting POC: deploy the P1-01 app to candidate host A and/or B | Claude Code → Codex | R3 (accounts, secrets, deployment) | P1-01 Verified; owner approves accounts and cost (D-06, D-09) | Nothing |
| D-1 | Visual direction exploration (Strata vs. an alternative), as mock-ups | Architect and owner | n/a | G0 | Everything |
| C-1 | Owner content collection | Owner | n/a | Now | Everything |

## P1-01: Architecture proof of concept
- **Goal.** Answer the open questions in ADR-0003 with measurements, in `worktrees/P1-01`.
- **Proves:**
  - local run on the owner's laptop, with peak memory and startup time;
  - a Project, Skill and Credential relationship, with a course-to-program hierarchy;
  - anonymous reads return only published and public records, shown by a failing test before the rule is added and a passing test after it;
  - drafts, versions and restore;
  - ~~scheduled publish through Payload jobs~~ (deferred, ADR-0008 R6);
  - an upload to local storage with image metadata stripped;
  - a Lighthouse score for one sample public page.
- **Does not prove:** production readiness, design or hosting (hosting measurements belong to P1-04, ADR-0008 R5).
- **Output:** the POC app in `apps/web` on its branch, marked "POC, do not merge to main without review", plus a measurements report.

## P1-02: Content inventory CLI
- **Goal.** `tools/content/inventory.mjs` scans `../owner-resources/` and writes or updates `../content-workbench/inventory/resource-inventory.csv` (see `docs/content/resource-pipeline.md`).
- **Requirements:**
  - Node standard library only (no dependencies, so no lockfile contention);
  - records path, category, size, SHA-256 and date only, and **never reads file contents beyond hashing**;
  - **skips `90-restricted/` and `_templates/` entirely**;
  - stable IDs across runs, duplicate detection by hash, and a `--dry-run` mode;
  - tests use synthetic fixtures under `tools/content/test-fixtures/`.
- **Privacy.** The implementing agent must **not** run the tool against the real `owner-resources`. The owner runs it.

## P1-04: Hosting proof of concept (needs owner approval first)
- **Goal.** P1-04 owns all hosting measurements (ADR-0008 R5). Plain Node (`next start`, option B, a Railway container) is the reference runtime; option A (Cloudflare Workers through OpenNext, Hyperdrive and Neon) is adopted only if these measurements earn it (ADR-0008 R6). Measure:
  - memory and bundle size (Workers limit: 64 MiB uncompressed);
  - cold start (Workers startup limit: 1 second);
  - image handling;
  - cost in the provider dashboards after seven days.

  Scheduled jobs are not measured: scheduled publishing is deferred (ADR-0008 R6).
- **Prerequisite.** The owner creates the Cloudflare, Neon and, if needed, Railway accounts in his own name, approves the spending ceiling, and places the secrets in environment variables himself.
