# Agent collaboration model

**Status:** Accepted. See ADR-0006, ADR-0008 (R5, R12, R14) and ADR-0009 (C9).

## 1. Participants and what each can see

| Participant | Runs where | Can see | Cannot see |
| --- | --- | --- | --- |
| Owner (Prince) | Everywhere | Everything | n/a |
| Lead architect (Claude chat) | Claude app, sometimes linked to the owner's files | Whatever the owner shares or connects. This repository, when the folder is connected. | The owner's Windows shell, agent sessions |
| Claude Code | Owner's laptop, in `PrinceHQ/platform` or a worktree | The repository, plus any path its task grants | Other agents' sessions. Private folders, unless granted. |
| Codex | Owner's laptop, in `PrinceHQ/platform` or a worktree | The repository (sandboxed) | Same as Claude Code |
| ChatGPT (external reviewer) | ChatGPT app | Only what the owner pastes or uploads | The repository, the file system |

None of these share memory. **The repository is the only shared memory.** Anything that is not in a committed file, or in a file the owner relays, does not exist for the next participant.

## 2. Default assignment, and why

| Work type | Default implementer | Default verifier | Reason |
| --- | --- | --- | --- |
| Features, UI, content model, architecture spikes | Claude Code | Codex | Matches the proven FXIL arrangement. A verifier from a different model family catches different mistakes. |
| Test harnesses, CI, tooling scripts, security hardening | Codex | Claude Code | Swapping roles keeps both agents honest and lets each review the other's patterns. |
| Independent audits (security, accessibility, performance) | n/a | Whichever agent did not build the audited area | Two-key rule |
| Research and comparisons | Architect, or either agent read-only | The other agent, or the external reviewer | Research needs challenge, not only execution |

These are defaults. The task file always names the implementer and the verifier explicitly. Assignments follow the task's needs. Neither agent is assumed weaker at any category of work.

## 3. Isolation: how two agents never collide

- **One task, one branch, one worktree.** Create it from `PrinceHQ/platform`:
  ```
  git worktree add ../worktrees/<task-id> -b task/<task-id>-<short-name>
  ```
  Claude Code can also use `claude --worktree <task-id>`.
- **Write scopes are declared.** Each task file lists the paths it may change and the paths it must not change. Two tasks running at the same time must have **disjoint** write scopes.
- **Shared hot files have one owner at a time.** These include `package.json`, the lockfile, database schema and migrations, design tokens and CI configuration. A task that needs one while another task holds it waits for that task, or is sequenced after it.
- **Verifiers work read-only.** A verifier writes only its review report. Fixes become correction tasks and are never applied quietly during review.
- **Never give an agent unrestricted mode.** Never start either agent with full-access or skip-permissions flags. Claude Code uses the permission rules in `.claude/settings.json`. Start Codex from the task worktree in PowerShell with explicit sandbox flags (ADR-0009 C9). Use `codex --sandbox read-only` for read-only reviews and `codex --sandbox workspace-write --ask-for-approval on-request` for other tasks. Codex's sandbox keeps `.git` read-only, so Codex asks for approval for Git writes required by the task, or the owner commits.

## 4. The relay protocol (the owner as courier)

Every hand-over is a file, so nothing depends on chat history.

```
Architect writes docs/tasks/<id>.md ──► owner commits it on main (or pastes it)
      │
      ▼
Implementer: short kickoff prompt ──► work ──► docs/reports/<id>-report.md (on the task branch)
      │
      ▼
Verifier: short kickoff prompt ──► docs/reports/<id>-review.md
      │
      ▼
Owner: review packet ──► ChatGPT (optional, needed for R3 and for gates) and architect
      │
      ▼
Owner decides: merge (Accepted) or correction task
```

**Reviews and merges (ADR-0008 R5).** Every review report names the exact commit it reviewed (full SHA). If the branch moves before merge, the verifier reviews the difference. Merges into `main` are run by the owner, with commands from the architect, after the verifier's verdict. Agents never merge.

### Kickoff prompts

Kickoff prompts stay short because the task file is complete.

**Implementer**, from the task's worktree or from `PrinceHQ/platform`:

> You are the implementer for task `<ID>`. Read `AGENTS.md`, then `docs/status/project-status.md`, then `docs/tasks/<ID>-*.md`. Follow the task file exactly and stay inside its write scope. If something in the task is wrong or impossible, stop and report instead of improvising. Write your report to `docs/reports/<ID>-report.md` using `docs/governance/templates/task-report.md`, commit on the task branch, then stop and give me the report path and a ten-line summary.

**Verifier**, from the same worktree, after the implementer has finished:

> You are the independent verifier for task `<ID>`. Do not rely on the implementer's report: inspect the code and run every check yourself. Read `AGENTS.md`, `docs/status/project-status.md`, `docs/tasks/<ID>-*.md`, then `docs/reports/<ID>-report.md`. Work read-only, except for writing `docs/reports/<ID>-review.md` using `docs/governance/templates/review-report.md`. Test every acceptance criterion one by one. Record the full SHA of the commit you reviewed. Give a verdict of Verified, Verified with notes, or Changes required, with evidence.

### Review packet for the external reviewer

The owner pastes or uploads these to ChatGPT:

1. the task file,
2. the task report,
3. the review report,
4. the output of `git diff --stat main...task/<branch>`,
5. any ADR the task touches.

Ask ChatGPT to challenge the work, not to summarize it.

## 5. Recovering context after a restart

An agent that starts cold, after a new session, a model change or a replacement, does this in order:

1. Read `AGENTS.md` (and `CLAUDE.md` for Claude Code).
2. Read `docs/status/project-status.md`.
3. Read the task file it was given. If it was given none, it does nothing and asks for one.
4. Read the ADRs named in the task.
5. Run `git status` and `git log --oneline -10` on its branch.

Anything decided outside these files is not binding until it is written into them.

## 6. Running at the same time, or one after another

| Situation | Same time? |
| --- | --- |
| Implementer and verifier on the same task | **No.** Verification starts after the report is committed. |
| Two implementation tasks with disjoint write scopes, each in its own worktree | Yes |
| Two tasks that both need a shared hot file (§3) | **No.** One after the other. |
| Any task and an owner content-collection session | Yes. Owner resources are outside the repository. |
| Database migrations or dependency upgrades | **No.** Nothing else may touch those files at the same time. |

**Concurrency on the owner's 8 GB laptop (ADR-0008 R12).** At most one agent runs installs, builds, development servers or test suites at a time. A second agent may run alongside for reviews, documentation, and zero-dependency tools and their tests.
