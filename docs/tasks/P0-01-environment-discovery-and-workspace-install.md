# P0-01: Environment discovery, workspace install and repository initialization

| Field | Value |
| --- | --- |
| Phase | T0, Readiness |
| Risk tier | R2 (sets up the privacy guard, so the R3 security checklist also applies) |
| Implementer | Claude Code. If Claude Code is not installed, Codex implements and Claude Code verifies later. |
| Verifier | Codex (task P0-02) |
| Branch / worktree | Initial import on `main` (**authorized for this task only**), then `task/P0-01-environment` in the main checkout |
| Depends on | The owner has placed the kit's `platform/` folder at `PrinceHQ/platform` |
| Can run at the same time as | Nothing. Run it alone. |
| Expected duration | About 15 to 30 minutes. No long downloads or installs. The laptop must stay awake and online while the agent runs. |

## Objective
Establish verified facts about the owner's development environment. Install the private workspace folders safely. Initialize the Git repository with the privacy guard active, and **prove** that the guard and the ignore rules work. Everything else in PrinceHQ builds on this.

## Owner steps before starting the agent (one after another, not at the same time)

### Step 1 (in File Explorer): place the kit
Put the kit's `platform` folder inside your `PrinceHQ` folder, so you get `PrinceHQ\platform\AGENTS.md`.
If `PrinceHQ\platform` already exists, **stop** and tell the architect. Do not merge the two by hand.

### Step 2 (directory `PrinceHQ\platform`, in PowerShell): start Claude Code
```
claude
```
If PowerShell says `claude` is not recognized, Claude Code is not installed. Tell the architect, or ask Codex to run this task (`codex` in the same directory).

### Step 3 (inside the agent): paste the kickoff prompt
> You are the implementer for task P0-01. Read AGENTS.md, then docs/status/project-status.md, then docs/tasks/P0-01-environment-discovery-and-workspace-install.md. Follow the task file exactly and stay inside its write scope. If something in the task is wrong or impossible, stop and report instead of improvising. Write your report to docs/reports/P0-01-report.md using docs/governance/templates/task-report.md, commit as the task describes, then stop and give me the report path and a ten-line summary.

## Scope
**May create or change:**
- `PrinceHQ/owner-resources/`, `PrinceHQ/content-workbench/`, `PrinceHQ/worktrees/` and `PrinceHQ/START-HERE.md`, **only through** `tools/workspace/init-workspace.mjs`
- `platform/.git/` (initialization and local configuration)
- `platform/.claude/settings.json`
- `platform/.scratch/` (temporary, git-ignored)
- `platform/docs/operations/environment.md` (section 2 and the "Known" table)
- `platform/docs/reports/P0-01-report.md`
- `platform/docs/status/project-status.md` (the "Phase Zero items" rows for P0-01 only)

**Must not change:** any other file in `platform/`, anything outside `PrinceHQ`, any system or global configuration (no global Git settings, no installs, no PATH changes).

**Private paths:** you may list the **top-level names** inside `PrinceHQ/` and confirm that folders exist. You may **not** open, list or read the contents of `owner-resources/` or `content-workbench/`, other than through the init script's own output.

## Requirements

### A. Environment discovery (read-only)
1. Run every command in `docs/operations/environment.md` §2, from PowerShell or Git Bash. Record the real output.
2. Also record:
   - the absolute path of `PrinceHQ`, and which drive it is on (SSD or HDD, from `Get-PhysicalDisk` or `Get-Volume`);
   - whether `git config --global core.autocrlf` is set;
   - the agent's own version and model.
3. Do not print secrets. For `git config user.email`, record only whether it is set.
4. If a tool is missing, record it as missing, with the install option you would recommend. **Do not install it.**

### B. Inspect PrinceHQ
5. List only the top-level entries of `PrinceHQ/`.
6. If unexpected files or folders exist besides `platform/`, report them. **Do not modify them.**
7. If `PrinceHQ` itself is a Git repository (`git -C .. rev-parse --show-toplevel` succeeds), **stop**.

### C. Install the workspace (non-destructive), from `PrinceHQ/platform`
8. Run `node tools/workspace/init-workspace.mjs --dry-run`, then `node tools/workspace/init-workspace.mjs`, then `node tools/workspace/init-workspace.mjs --check`. Paste the outputs.
   - If Node.js is missing, **stop** and report: do not hand-create the folders. The script's no-overwrite guarantees matter.

### D. Initialize the repository, from `PrinceHQ/platform`
9. Run, one after another:
   ```
   git init -b main
   git config core.hooksPath .githooks
   git config core.autocrlf false
   ```
   All three are local to this repository; do not change the global Git configuration. If the global Git identity is not set, **stop** and ask the owner to set it.
10. Stage the kit exactly as delivered (`git add -A`). Run `git status`. Confirm that nothing outside `platform/` and no private or secret file is staged.
11. Commit on `main` with the message `chore: initial PrinceHQ platform import (P0-01)`. The pre-commit guard runs. This is the only commit to `main` this task may make.
12. Create the branch `task/P0-01-environment` for all remaining work.

### E. Prove that the privacy controls work
13. Clone the repository into `platform/.scratch/guard-test`. `.scratch/` is already git-ignored; confirm it with `git check-ignore -v .scratch/x`.
14. In the scratch clone, enable the hook (`git config core.hooksPath .githooks`), then try to commit each of the following **separately**. Each must be **blocked**. Record the guard's message each time.
    - a file named `.env` containing the line `TEST=1`
    - `keys/test.pem`
    - `notes/sample.pdf` (any small PDF-named file)
    - `private/plan.md`
    - `content-workbench/x.md`
    - a 6 MB file (`fsutil file createnew big.bin 6291456`)
    - a text file containing the string `AKIA` followed by exactly 16 uppercase letters or digits (a fake value you make up)
15. Confirm that a normal text file **commits successfully** in the scratch clone.
16. In the real repository, run `git check-ignore -v` against example paths (`.env`, `node_modules/x`, `owner-resources/x`, `.claude/settings.local.json`). Paste the output.
17. Confirm `git -C ../owner-resources rev-parse` fails, which shows the private folder is outside any repository.
18. Delete `platform/.scratch/guard-test` afterwards. Deleting this temporary folder is authorized.

### F. Claude Code permission rules
19. Using Claude Code's **current** documentation (or `/permissions`), create `.claude/settings.json` with rules that:
    - **deny** reading or editing `../owner-resources/**` and `../content-workbench/**`;
    - **deny** reading `.env` and `.env.*` (except `.env.example`);
    - **ask** before `git push` and before any `git` command that rewrites history.
20. Test one deny rule: attempt to read `../owner-resources/README.md` and show that it is refused. Record the exact rule syntax that worked.

### G. Document and report
21. Fill in `docs/operations/environment.md` §1 (mark items you verified) and §2.
22. Write `docs/reports/P0-01-report.md`.
23. Update your rows in `project-status.md`.
24. Commit on `task/P0-01-environment`, then stop.

## Acceptance criteria
- [ ] AC1: Every environment item in `environment.md` §2 is either filled in with real output or marked missing.
- [ ] AC2: `init-workspace.mjs --check` reports 0 missing items. No pre-existing file was overwritten (the script's "Kept existing" list is in the report).
- [ ] AC3: `PrinceHQ` is not a Git repository. `platform` is, with `core.hooksPath=.githooks`.
- [ ] AC4: `git ls-files` contains no path with `owner-resources`, `content-workbench`, `.env`, `.pem`, or any image, PDF or Office file.
- [ ] AC5: All seven guard tests in E14 were blocked, and E15 succeeded. The messages are in the report.
- [ ] AC6: The `.claude/settings.json` deny rule was tested and refused the read.
- [ ] AC7: `main` has exactly one commit, and all other work is on `task/P0-01-environment`.
- [ ] AC8: The report lists missing tools with recommended install options, and nothing was installed.

## Stop conditions
Stop and report if:
- `PrinceHQ` is inside a Git repository;
- `platform/` contains files you did not expect;
- Node.js or Git is missing;
- the global Git identity is not set;
- any guard test is **not** blocked (do not "fix" the hook yourself: report it);
- anything would require changing files outside your scope.
