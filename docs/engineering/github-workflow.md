# GitHub workflow

The repository `github.com/princee-pro/PrinceHQ` is public and is the source of truth (ADR-0014). The laptop is where work is done.

## 1. The path of one task

| Step | Who | What |
| --- | --- | --- |
| 1 | Architect | Writes the task file. |
| 2 | Owner | Runs the wave script, which creates the branch `task/<id>-<name>` and its worktree. |
| 3 | Agent | Implements, runs the gates, writes the report, and commits on the task branch. |
| 4 | Claude Code | `git push -u origin <branch>`, then `gh pr create --base main --fill --draft`. Codex cannot reach the network from its sandbox, so the owner's wave script pushes its branch and opens its pull request. |
| 5 | CI | Runs on the pull request: typecheck, lint, unit and exhibit tests, guard tests, secret scan, CodeQL. |
| 6 | Architect | Reviews the pull request on GitHub, and asks for a separate verification task when ADR-0012 requires one. |
| 7 | Owner | Merges through the architect's wave script, which runs `gh pr merge <n> --squash --author-email 164745199+princee-pro@users.noreply.github.com`. The no-reply author is always set explicitly, because a merge on GitHub otherwise uses the account's primary email. The branch is deleted automatically. |
| 8 | Owner | On the laptop: `git switch main`, then `git pull`. |

## 2. Rules

- Nobody pushes to `main`. Branch protection enforces this for everyone, administrators included.
- Never force-push, never rewrite pushed history, never delete someone else's branch.
- Never commit `.env*` files (except `.env.example`), secrets or anything from `owner-resources`, `content-workbench` or `secrets`. The pre-commit guard blocks them; CI and GitHub push protection check again.
- Commits use Conventional Commits with the task ID, for example `fix(P2-01-C1): harden content imports`.
- Claude Code pushes after **every** commit, and opens its draft pull request at the first push. Work that has reached GitHub survives a session that ends early.
- Only the architect edits `docs/status/project-status.md`. Parallel task branches never touch it, so they cannot conflict.
- Each agent ends its session with one line, `TASK COMPLETE: <id>` or `TASK STOPPED: <id>: <reason>`, so the owner knows when to run the next step.
- Commit identity on the laptop is the owner's no-reply address: `164745199+princee-pro@users.noreply.github.com`. A commit with a personal address is refused by GitHub (the owner's "Block command line pushes that expose my email" setting).
- CI logs are public. A step never prints an environment value.

## 3. Versions and releases

- Semantic versions: `v0.<milestone>.<patch>` until the first public launch, which is `v1.0.0`.
- A release is created after the milestone's pull requests are merged: an annotated tag on `main` and a GitHub Release whose notes link the reports.
- Milestones on GitHub match `docs/status/roadmap.md`.

## 4. Secrets in CI

| Secret | Holds | Used by |
| --- | --- | --- |
| `PRINCEHQ_PRIVATE_TERMS` | Comma-separated names that must never appear in public output | The exhibit test |

Workflows read secrets only through `${{ secrets.NAME }}`, and pull requests from forks receive none.

## 5. Deployment

Not configured yet. Continuous deployment arrives with the hosting task (P1-04). It will deploy only from `main`, after CI passes, with its credentials held as GitHub environment secrets.
