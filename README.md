# PrinceHQ

The source of **PrinceHQ**, the personal digital headquarters of **Prince Gisubizo Mazimpaka**, AI Systems & Software Engineer in Kigali, Rwanda. It has three parts:

- a public website that presents his work, research, credentials and background;
- a private control center, where every piece of content is edited, reviewed and published without touching code;
- a public assistant, planned, that answers only from published content.

> **Status: in active development.** The application runs locally against a development database and is not yet deployed. The public frontend is being redesigned ("Strata / Studio"). Current state: [`docs/status/project-status.md`](docs/status/project-status.md). Roadmap: [`docs/status/roadmap.md`](docs/status/roadmap.md).

## Why this repository is public

PrinceHQ is built in the open as a record of how its owner engineers software: the code, its architecture decisions, the task briefs, the implementation reports, the independent reviews and every commit that connects them. Read it as a case study as much as a codebase.

## What is built so far

| Area | What exists | Where |
| --- | --- | --- |
| Application | One Next.js 16 application with Payload CMS 3 inside it: the public site, the admin at `/admin` and Payload's REST API | `apps/web` |
| Content model | Projects, credentials (programmes and courses), education, experience, notes, decision records, organizations and skills, plus site-wide globals. Every record has drafts, versions, visibility and verification. | `apps/web/src/collections`, `apps/web/src/globals` |
| Privacy boundary | Every public read goes through one module: anonymous, with an explicit field selection and a published-and-public check. Private fields have field-level access. | `apps/web/src/server/public-data` |
| Control Room | Payload's admin as a workplace: seven workspaces, an overview, publishing that shows what a change does, fifteen checks of the content, and a private search over everything (ADR-0025) | `apps/web/src/admin` |
| Content pipeline | `pnpm import:content` turns a reviewed content package into private drafts. It never publishes. | `apps/web/src/import`, [`docs/content/content-package.md`](docs/content/content-package.md) |
| Contact channels | The email address and the WhatsApp number are served only while their switch is on, on request, through POST routes that are rate-limited and never cached. Switched off, no route or API gives them (ADR-0026) | `apps/web/src/server/correspondence` |
| Tests | Unit, integration and exhibit tests (Vitest), a smoke test over every public route, and a test harness for the privacy guard | `apps/web/tests`, `tools/guard` |
| Privacy guard | A pre-commit hook that blocks secrets, private paths and personal documents | `.githooks/pre-commit` |

## Stack

TypeScript · Next.js 16 (App Router, React Server Components) · React 19 · Payload CMS 3 · PostgreSQL on Neon · pnpm 12 · Node.js 24 · Vitest.

Why each was chosen: [`docs/decisions/`](docs/decisions/), starting with [ADR-0003](docs/decisions/0003-application-stack.md).

## How it is built

The owner directs a small engineering team of AI agents under written rules:

| Role | Who | Responsibility |
| --- | --- | --- |
| Owner | Prince Gisubizo Mazimpaka | Direction, owner decisions, merges into `main`, approval of everything published |
| Lead architect | Claude (chat) | Architecture, task briefs, design direction, code review |
| Implementer | Claude Code | Builds features, each in its own branch and worktree |
| Implementer and verifier | Codex | Builds scoped work, and independently verifies security-sensitive changes |

Every piece of work follows the same path:

1. A task file in [`docs/tasks/`](docs/tasks/).
2. An isolated branch.
3. An implementation report in [`docs/reports/`](docs/reports/).
4. Review: by the architect, plus a separate verification in [`docs/reports/reviews/`](docs/reports/reviews/) for privacy, authentication, secrets and deployment.
5. A pull request that must pass CI, merged by the owner.

Decisions with lasting consequences are recorded as ADRs. The rules agents work under are in [`AGENTS.md`](AGENTS.md) and [`docs/governance/`](docs/governance/).

## Repository map

```
apps/web/              the application (Next.js + Payload)
  src/app/(frontend)/  public routes
  src/app/(payload)/   the admin and the REST API
  src/server/          public-data boundary, correspondence, exhibit registry
  src/collections/     content model
  tests/               unit and integration tests
docs/
  decisions/           architecture decision records (ADRs)
  tasks/               task briefs, one per unit of work
  reports/             implementation reports and independent reviews
  status/              project status and roadmap
  architecture/        architecture overview and content model
  security/            security baseline and threat model
  engineering/         standards, local development, GitHub workflow
tools/                 privacy guard tests, content inventory, workspace setup
```

## Running it locally

You need Node.js 24, pnpm 12 and a PostgreSQL database. The project uses a Neon development branch.

```sh
pnpm install --frozen-lockfile
cp apps/web/.env.example apps/web/.env.local   # then fill in your own values
pnpm check-env
pnpm dev                                      # http://localhost:3000, admin at /admin
```

Quality gates, from the repository root:

```sh
pnpm typecheck
pnpm lint
pnpm --filter web test:unit
pnpm test            # unit and integration; needs the database
pnpm build
```

The full guide: [`docs/engineering/local-development.md`](docs/engineering/local-development.md).

## Security

No credentials, connection strings or private documents are in this repository or its history. Private materials live outside the repository by design ([ADR-0002](docs/decisions/0002-workspace-layout-and-privacy-boundary.md)). To report a vulnerability, see [`SECURITY.md`](SECURITY.md).

## Licence

All rights reserved: the code is published to be read and evaluated, not reused. See [`LICENSE`](LICENSE).
