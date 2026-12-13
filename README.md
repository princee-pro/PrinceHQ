# PrinceHQ platform

The software repository for **PrinceHQ**, the personal digital headquarters of Prince Gisubizo Mazimpaka: a public website, a private control center and a public-content assistant, built on one structured content record.

**Current phase:** T0, Readiness (Phase Zero). No application code exists yet, by design. See `docs/status/project-status.md`.

## Start here
| You are | Read |
| --- | --- |
| The owner | `../START-HERE.md` (where to put your materials), then `docs/status/project-status.md` |
| An engineering agent | `AGENTS.md`. Claude Code also loads `CLAUDE.md`. |
| A human engineer | `docs/README.md` (documentation map), then `docs/architecture/architecture-overview.md` |

## Workspace layout
```
PrinceHQ/                 plain folder (not a Git repository)
├── START-HERE.md
├── owner-resources/      private owner materials (never in Git)
├── content-workbench/    private prepared content (never in Git)
├── platform/             ← this repository
└── worktrees/            per-task Git worktrees
```
Why it is laid out this way: `docs/decisions/0002-workspace-layout-and-privacy-boundary.md`.

## First-time setup (from `PrinceHQ/platform`)
These steps run one after another:
1. `node tools/workspace/init-workspace.mjs --dry-run`, then run it again without `--dry-run`. This creates the private folders. It never overwrites anything.
2. `git config core.hooksPath .githooks`. This enables the privacy guard. Run it in **every** clone.

The full procedure, with verification, is task `docs/tasks/P0-01-environment-discovery-and-workspace-install.md`.

## Proposed stack (pending Gate G1)
TypeScript · Next.js 16 · Payload CMS 3 · PostgreSQL (Neon) · Cloudflare R2, edge and Access. Rationale: `docs/decisions/0003-application-stack.md` and `0004-data-storage-and-hosting.md`.
