# P0-02: Independent verification of P0-01

| Field | Value |
| --- | --- |
| Phase | T0, Readiness |
| Risk tier | R2 |
| Implementer | n/a (verification task) |
| Verifier | Codex. If Codex implemented P0-01, Claude Code verifies instead. |
| Branch / worktree | Read-only on `task/P0-01-environment`. Writes only `docs/reports/P0-01-review.md`, plus temporary files in `.scratch/`. |
| Depends on | P0-01 report committed |
| Can run at the same time as | Nothing. It runs **after** P0-01. |
| Expected duration | About 10 to 20 minutes. The laptop must stay awake and online. |

## Owner steps (one after another)

### Step 1 (directory `PrinceHQ\platform`, PowerShell): switch to the task branch
```
git switch task/P0-01-environment
```

### Step 2 (directory `PrinceHQ\platform`, PowerShell): start Codex in its sandboxed default mode
```
codex
```
Do not use full-access or approval-bypass options.

### Step 3 (inside Codex): paste the kickoff prompt
> You are the independent verifier for task P0-01. Do not rely on the implementer's report: inspect and run every check yourself. Read AGENTS.md, docs/status/project-status.md, docs/tasks/P0-01-environment-discovery-and-workspace-install.md, docs/tasks/P0-02-independent-verification-of-P0-01.md and docs/reports/P0-01-report.md. Work read-only, except for docs/reports/P0-01-review.md and temporary files in .scratch/. Test every acceptance criterion one by one. Give a verdict of Verified, Verified with notes, or Changes required, with evidence.

## What to verify
1. **Environment facts.** Re-run at least the Node, Git, Claude Code, Codex, RAM and disk commands. Compare the results with `environment.md`. Report any differences.
2. **Workspace.** Run `node tools/workspace/init-workspace.mjs --check` from `PrinceHQ/platform`. It must report 0 missing items. Do **not** read the contents of the private folders.
3. **Repository state:**
   - `git -C .. rev-parse --show-toplevel` must fail.
   - `git config --get core.hooksPath` must return `.githooks`.
   - `git log --oneline main` must show exactly one commit.
   - `git ls-files` must contain no private paths, secret-like files, images, PDFs or Office files.
4. **The privacy guard, re-tested independently.**
   - Clone into `.scratch/verify-guard` and enable the hook there.
   - Repeat the seven blocked cases from P0-01 E14, and create your own fake test values.
   - Add **two new cases of your own design** that a careless commit might contain.
   - Record every result. Delete the scratch clone afterwards.
5. **Ignore rules.** Run `git check-ignore -v` on the paths from P0-01 E16, plus `apps/web/.env.local` and `.claude/worktrees/x`.
6. **Permission rules.** Read `.claude/settings.json` and judge whether its rules match P0-01 F19. You cannot test Claude Code's enforcement from Codex: say so, and do not mark it as verified.
7. **Documentation consistency.** Every path that `AGENTS.md`, `CLAUDE.md` and `docs/README.md` refer to must exist. List any broken references.
8. **Scope.** `git diff main...task/P0-01-environment --stat` must show only files within P0-01's write scope.

## Acceptance criteria for this review
- [ ] Each of P0-01's AC1 to AC8 has your own verdict and evidence.
- [ ] Your two additional guard cases are documented.
- [ ] The verdict is stated, and any findings have a suggested correction-task scope.
