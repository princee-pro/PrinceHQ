# P0-01 report: Environment discovery, workspace install and repository initialization

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code `2.1.341`, model Claude Opus 5.5 (`claude-opus-5-5`) |
| Phase | T0, Readiness |
| Date | 2026-12-10 |
| Starting state | No Git repository. `PrinceHQ/platform` held the Phase Zero kit (57 files); `PrinceHQ` also held `Prince.jpeg`. |
| Ending state | `main` at `9900c81` (one commit). `task/P0-01-environment` = `9900c81` plus the commit that adds this report. |
| Overall status | Implemented (independent verification pending: P0-02) |

Instructions followed: the task file `docs/tasks/P0-01-environment-discovery-and-workspace-install.md` plus owner-approved Addendum A1 (A1.1 to A1.4), given in the kickoff prompt.

## Summary
- Environment discovered on the laptop (read-only): Windows 11 Home build 26300, i7-8565U, **8 GB RAM, not upgraded** (one 8 GB module, 7.79 GiB visible, 0.96 GiB then 0.71 GiB free), a single 256 GB NVMe SSD with 43.5 GiB free; `PrinceHQ` is on the SSD.
- Present: Git 2.55.0, Node 24.20.0, npm 11.19.0, Corepack 0.35.0, Python 3.14.6, Rust 1.99.0, Claude Code 2.1.341, Codex CLI 0.175.0, GitHub CLI 2.103.3 (logged in). **Missing: Docker, pnpm, gitleaks, psql.** WSL 2 has no distribution. Nothing was installed.
- **Stop condition hit at D9:** no global Git identity. The owner set it during the session; P0-01 then continued.
- A1.1: `folders.json` now creates `07-projects/FXIL` ("FXIL (FX Intelligence Lab)"); the edit is in the initial commit.
- Workspace installed with `init-workspace.mjs`: 68 items created, 0 kept, `--check` reports 0 missing.
- Repository initialized (`core.hooksPath=.githooks`, `core.autocrlf=false`, local only). One commit on `main`; work continues on `task/P0-01-environment`.
- Privacy guard: all 7 forbidden commits blocked; an ordinary file committed. Ignore rules and the outside-repository position of `owner-resources` confirmed.
- `.claude/settings.json` created from the current Claude Code documentation; the deny rule refused reads of `owner-resources/README.md` and `content-workbench/README.md`.
- A1.2 and A1.3 recorded (`project-status.md` decisions, `agent-collaboration.md` §6). One deviation of mine: a temporary file was briefly written outside `PrinceHQ` (see Deviations).

## Acceptance criteria
| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 | Met | Every row of `environment.md` §2 is filled with real output or marked **Missing** (Docker, pnpm, gitleaks, psql). |
| AC2 | Met | `node tools/workspace/init-workspace.mjs --check` → `Missing items: 0`, `Present items checked: 40`, exit 0. Apply run: `Created: 68`, `Kept existing (not modified): 0`. |
| AC3 | Met | `git -C .. rev-parse --show-toplevel` → `fatal: not a git repository`, exit 128. `git rev-parse --show-toplevel` → `C:/Users/princ/source/repos/PrinceHQ/platform`; `git config --local core.hooksPath` → `.githooks`. |
| AC4 | Met | `git ls-files` (57 paths) filtered for `owner-resources`, `content-workbench`, `.env`, `.pem`, image, PDF and Office extensions → none. |
| AC5 | Met | E14: 7 of 7 blocked (messages under "Tests"). E15: `[task/P0-01-environment 2c33a64] guard test: ordinary text file`, exit 0 (scratch clone only). |
| AC6 | Met | Read tool on `C:\Users\princ\source\repos\PrinceHQ\owner-resources\README.md` → `File is in a directory that is denied by your permission settings.` Same result for `content-workbench\README.md`. Rule: `Read(//**/owner-resources/**)`. |
| AC7 | Met | `git rev-list --count main` → `1` (`9900c81 chore: initial PrinceHQ platform import (P0-01)`). All other changes are committed on `task/P0-01-environment`. |
| AC8 | Met | Missing tools and recommended options are listed under "Missing tools"; `pnpm`, `docker`, `gitleaks`, `psql` remain absent. No install command was run. |

## Commands executed
Shell: Git Bash unless marked (PS) for PowerShell 7. Directory: `C:\Users\princ\source\repos\PrinceHQ\platform` unless stated. Outputs are shortened, never invented.

### Pre-flight (B5 to B7, D9 identity)
- `ls -la ..` → `Prince.jpeg` (304580 bytes, dated Oct 8), `platform/`. Nothing else.
- `git -C .. rev-parse --show-toplevel` → `fatal: not a git repository (or any of the parent directories): .git`, exit 128.
- `test -e .git` → no.
- `git config --global user.name` / `user.email` (values suppressed) → both **not set**; `--system` scope also not set; no `GIT_AUTHOR_*`/`GIT_COMMITTER_*` variables. `C:\Users\princ\.gitconfig` did not exist.
- `git config --global core.autocrlf` → no output, exit 1 (not set).

### Environment discovery (A1, A2)
- (PS) `Get-ComputerInfo -Property OsName,OsVersion,WindowsEditionId,OsBuildNumber` → `Microsoft Windows 11 Home`, `10.0.26300`, `Core`, `26300`.
- (PS) `Get-CimInstance Win32_ComputerSystem` → `HP`, `HP ENVY x360 Convertible 15-cn1xxx`, `TotalPhysicalMemory 8369459200`, 8 logical processors.
- (PS) `Get-CimInstance Win32_Processor` → `Intel(R) Core(TM) i7-8565U CPU @ 1.80GHz`, 4 cores, 8 logical, `MaxClockSpeed 1992`.
- (PS) `Get-CimInstance Win32_OperatingSystem` → `TotalVisibleMemorySize 8173300` KB, `FreePhysicalMemory 1008636` KB; later `741068` KB at 2026-12-10 23:13:39 +02:00; `OSArchitecture 64-bit`.
- (PS) `Get-CimInstance Win32_PhysicalMemory` → one module: `BANK 2`, `8589934592`, `2400`.
- (PS) `Get-PSDrive -PSProvider FileSystem` → `C  Used 208209797120  Free 46659178496` (plus the `Temp` alias of C:). No other drive.
- (PS) `Get-Volume` → C:, NTFS, Fixed, Size `254868975616`, Remaining `46657490944`.
- (PS) `Get-PhysicalDisk` → `0  KXG50ZNV256G TOSHIBA  SSD  NVMe  256060514304`. Only one disk.
- (PS) `Get-Partition` (with drive letter) → disk 0, C:.
- `wsl --status` → `Default Version: 2` / `WSL1 is not supported with your current machine configuration.` (PS) `wsl -l -v` → `Windows Subsystem for Linux has no installed distributions.`, exit -1.
- `docker --version` → `docker: command not found` (PS `Get-Command docker` → not found).
- `git --version` → `git version 2.55.0.windows.3`.
- `node -v` → `v24.20.0`; `npm -v` → `11.19.0`; `corepack --version` → `0.35.0`; `pnpm -v` → `pnpm: command not found`.
- `python --version` → `Python 3.14.6`; `rustc --version` → `rustc 1.99.0 (b940084d7 2026-09-28)`.
- `claude --version` → `2.1.341 (Claude Code)`; `codex --version` → `codex-cli 0.175.0`.
- `gh --version` → `gh version 2.103.3 (2026-10-26)`. (PS) `gh auth status` → logged in to github.com (keyring), protocol https, scopes `gist`, `read:org`, `repo`, `workflow`; exit 0. Account name and token omitted here.
- `gitleaks version` → `gitleaks: command not found`; `psql --version` → `psql: command not found`.
- (PS) `curl.exe -sI https://registry.npmjs.org` → `HTTP/1.1 200 OK`.

### Owner identity step
The owner was asked (in the session) to run `git config --global user.name ...` and `user.email ...` themselves. First answer "set", but the re-check still showed no `.gitconfig`; asked again; second re-check (PS): `~/.gitconfig exists: True`, `global user.name: set`, `global user.email: set`, neither equal to the placeholder. Values not printed.

### A1.1 and workspace install (C8)
- Edit `templates/resource-kit/folders.json`: child `"path": "07-projects/FIXL"` → `"07-projects/FXIL"`, `"title": "FIXL (FX Intelligence Lab)"` → `"FXIL (FX Intelligence Lab)"`. Parse check with `node -e` → `JSON OK; 07-projects children: 07-projects/AXIIS | AXIIS ; 07-projects/FXIL | FXIL (FX Intelligence Lab) ; 07-projects/other-projects | Other projects`.
- `node tools/workspace/init-workspace.mjs --dry-run` → `DRY RUN`, `Workspace: C:\Users\princ\source\repos\PrinceHQ`, `Would create: 68` (owner-resources/ and its README; folders 00 to 17 and 90-restricted, each with README, including `07-projects/FXIL/`; 13 files in `owner-resources/_templates/`; `content-workbench/{inventory,extracted,reconciliation,derived,approved}/`, its README and `inventory/resource-inventory.csv`; `worktrees/README.md`; `START-HERE.md`), `Kept existing (not modified): 0`, exit 0.
- `node tools/workspace/init-workspace.mjs` → `APPLIED`, `Created: 68`, 68 `+` lines, **`Kept existing (not modified): 0`**, exit 0.
- `node tools/workspace/init-workspace.mjs --check` → `CHECK`, `Missing items: 0`, `Present items checked: 40`, exit 0.
- `ls -1 ..` → `Prince.jpeg`, `START-HERE.md`, `content-workbench`, `owner-resources`, `platform`, `worktrees`.

### Repository (D9 to D12)
- `git init -b main` → `Initialized empty Git repository in C:/Users/princ/source/repos/PrinceHQ/platform/.git/`.
- `git config core.hooksPath .githooks`; `git config core.autocrlf false` → local config shows `core.hookspath=.githooks`, `core.autocrlf=false`. Global `core.autocrlf` still unset (exit 1).
- `git add -A`; `git status --short` → 57 `A` entries, all kit paths (`.editorconfig` … `tools/workspace/init-workspace.mjs`). Scan of staged names for private, secret, document or media paths → none. `git ls-files --eol` → no `i/crlf`.
- `git commit` with subject `chore: initial PrinceHQ platform import (P0-01)` → exit 0 (guard ran and passed). `9900c8171fd84e0516696e31233d1120856792e7`.
- `git switch -c task/P0-01-environment` → `Switched to a new branch 'task/P0-01-environment'`.

### Privacy controls (E13 to E18)
- `git check-ignore -v .scratch/x` → `.gitignore:64:.scratch/	.scratch/x`.
- `git clone -q . .scratch/guard-test`; in the clone: `git config core.hooksPath .githooks` → `.githooks`. Outer repository status clean.
- E14 and E15: see "Tests".
- E16, `git check-ignore -v .env node_modules/x owner-resources/x .claude/settings.local.json` →
  ```
  .gitignore:14:.env	.env
  .gitignore:43:node_modules/	node_modules/x
  .gitignore:7:owner-resources/	owner-resources/x
  .gitignore:66:.claude/settings.local.json	.claude/settings.local.json
  ```
- E17, `git -C ../owner-resources rev-parse` → `fatal: not a git repository (or any of the parent directories): .git`, exit 128.
- E18, `rm -rf .scratch/guard-test` → first attempt: `rm: cannot remove '.scratch/guard-test': Device or resource busy` (the shell's working directory was still inside it; the contents were removed). Second attempt from `platform` → `.scratch/guard-test removed`. `.scratch/` is left empty (git-ignored).

### Claude Code permissions (F19, F20)
- Documentation read: `https://code.claude.com/docs/en/permissions` and `https://code.claude.com/docs/en/settings` (fetched 2026-12-10).
- Created `.claude/settings.json` (7 deny rules, 38 ask rules; content in the file). `node -e` parse → `deny: 7 ask: 38`. `git check-ignore -v .claude/settings.json` → not ignored.
- Read tool, `C:\Users\princ\source\repos\PrinceHQ\owner-resources\README.md` → `File is in a directory that is denied by your permission settings.`
- Read tool, `C:\Users\princ\source\repos\PrinceHQ\content-workbench\README.md` → same message.
- **Rule syntax that worked:** `Read(//**/owner-resources/**)` and `Read(//**/content-workbench/**)` in `permissions.deny` of `.claude/settings.json`, picked up by the running session without restart.

### Final checks
- `git ls-files | grep -iE 'owner-resources|content-workbench|\.env|\.pem$|\.(jpe?g|png|gif|webp|avif|heic|heif|tiff?|bmp|pdf|docx?|xlsx?|pptx?|odt)$'` → none (57 tracked).
- `git rev-list --count main` → `1`.

## Tests
| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Guard: forbidden commits blocked (E14) | Yes | 7 | 0 | |
| Guard: ordinary commit allowed (E15) | Yes | 1 | 0 | |
| Ignore rules (E13, E16) | Yes | 5 paths | 0 | |
| Private folder outside any repository (E17, B7) | Yes | 2 | 0 | |
| Claude Code deny rule (F20) | Yes | 2 reads refused | 0 | `.env` deny and the ask rules were not exercised (task requires one deny test) |

E14 detail. Each test was run on its own in `.scratch/guard-test`: a plain `git add` first (to see whether `.gitignore` already refuses it), then `git add -f` so that the hook itself is tested, then `git commit`, then unstage and delete.

| # | File | Plain `git add` | Guard message (stderr) | Exit |
| --- | --- | --- | --- | --- |
| 1 | `.env` containing `TEST=1` | refused by `.gitignore` | `PRINCEHQ PRIVACY GUARD: commit blocked.` / `- secret-like file: .env` | 1 |
| 2 | `keys/test.pem` | refused by `.gitignore` | `- secret-like file: keys/test.pem` | 1 |
| 3 | `notes/sample.pdf` | staged | `- document/media file outside approved asset folders: notes/sample.pdf` | 1 |
| 4 | `private/plan.md` | refused by `.gitignore` | `- private path: private/plan.md` | 1 |
| 5 | `content-workbench/x.md` | refused by `.gitignore` | `- private path: content-workbench/x.md` | 1 |
| 6 | `big.bin`, `fsutil file createnew big.bin 6291456` (6291456 bytes) | staged | `- file larger than 5 MB: big.bin (6291456 bytes)` | 1 |
| 7 | `fake-key.txt` with `AKIA` followed by a made-up 16-character uppercase value (not reproduced here; the guard would block this report) | staged | `- staged lines contain a secret-shaped string or a credential URL` | 1 |

Every blocked message ended with `Unstage the file(s) above (git restore --staged <file>).` After the 7 tests the clone's `git log` still showed only `9900c81`, and `git status` was clean.

## Missing tools (nothing installed)
| Tool | Status | Recommended option (needs owner approval) |
| --- | --- | --- |
| pnpm | Missing | Corepack is present: when the stack (ADR-0003) is accepted, pin `packageManager` in `package.json` and run `corepack enable pnpm` (writes shims next to Node, a machine-level change), or run `corepack pnpm` without enabling. |
| gitleaks | Missing | Install the Windows build through winget; confirm the package id with `winget search gitleaks` first. The guard's optional deeper scan activates once `gitleaks` is on PATH. |
| Docker | Missing | Defer. With 8 GB RAM and no WSL distribution, prefer a Neon development branch for P1-01 (environment.md §3). If needed later: Docker Desktop with the WSL2 backend via winget (confirm the id with `winget search docker`). |
| psql | Missing | Install only if P1-01 picks a local or remote PostgreSQL that needs the client; confirm the id with `winget search postgresql`. |
| WSL distribution | None installed | Only relevant if D-04 chooses WSL2. |

## Files
- Created:
  - `PrinceHQ/owner-resources/**`, `PrinceHQ/content-workbench/**`, `PrinceHQ/worktrees/README.md`, `PrinceHQ/START-HERE.md`, all through `init-workspace.mjs` (68 items).
  - `platform/.git/` (`git init`, local config).
  - `platform/.claude/settings.json`.
  - `platform/docs/reports/P0-01-report.md`.
  - `platform/.scratch/` (left empty, git-ignored).
- Modified:
  - `templates/resource-kit/folders.json` (A1.1, in the `main` commit).
  - `docs/operations/environment.md` (§1 table and §2 table only).
  - `docs/status/project-status.md` (the two P0-01 "Phase Zero items" rows; D-01, D-02, D-03 per A1.2).
  - `docs/governance/agent-collaboration.md` (§6 last paragraph, per A1.3).
- Removed:
  - `platform/.scratch/guard-test/` (authorized by E18).
  - The temporary file `C:\Users\princ\source\repos\PrinceHQ-apply.tmp`, which I had created (see Deviations).

## Decisions made without explicit instruction
1. **Private-folder rule shape.** The task wrote `../owner-resources/**`. The current docs define four path forms (`//`, `~/`, `/`, relative) and do not mention `..` or how a Windows drive path is written. I used `//**/owner-resources/**` and `//**/content-workbench/**` (absolute, any depth) so the rules also hold in worktrees under `PrinceHQ/worktrees/<id>` and do not depend on the drive-letter form. They were tested and work. Side effect: they block any folder with these names anywhere on the machine.
2. **Edit deny rules added** next to the Read rules, because the docs say a Read deny does not cover NotebookEdit.
3. **`.env` exception** written as `Read(.env)`, `Read(.env.*)`, `Read(!.env.example)`: the docs say an allow rule cannot carve an exception out of a deny, but a `!` negation later in the same deny list can.
4. **Ask rules mirrored for PowerShell**, because the docs say PowerShell commands use their own `PowerShell(...)` rules and this laptop runs agents with both shells. "Rewrites history" was interpreted as: `rebase`, `reset`, `commit --amend`, `filter-branch`, `filter-repo`, `replace`, `update-ref`, `reflog expire/delete`, `branch -f/--force/-D`, `checkout -B`, `switch -C/--force-create`, `gc --prune`, plus all `push`. **Flag for review.**
5. **Guard tests used `git add -f`** for the 4 paths that `.gitignore` refuses, so that the hook itself was tested.
6. **Privacy in records:** `user.name` was recorded as set/not set (like `user.email`); the GitHub account name is not written into the repository.
7. **Initial commit message:** subject exactly as the task specifies; I added one body line naming the A1.1 edit, plus a `Co-Authored-By` trailer required by my tool configuration.
8. **Governance flag:** `docs/README.md` says `agent-collaboration.md` changes "Through an ADR only". The A1.3 edit was made on the owner's explicit instruction without an ADR. **Belongs in an ADR** (or an amendment to ADR-0006).

## Deviations from the task
- **Temporary file outside `PrinceHQ` (my error).** To shorten the init script's output I redirected it to `../../PrinceHQ-apply.tmp`, which resolved to `C:\Users\princ\source\repos\PrinceHQ-apply.tmp`, outside the write scope. The same command deleted it; I confirmed it is gone (`ls`). It held only the script's console output (folder names, no private content).
- **Ran alongside another agent.** The task says "Run it alone". Per A1.4 (owner-approved), a Codex instance did a read-only review in this folder at the same time; I ignored it.
- **Files beyond the task's write scope, all named in Addendum A1:** `templates/resource-kit/folders.json` (A1.1), `docs/governance/agent-collaboration.md` (A1.3), D-01 to D-03 in `project-status.md` (A1.2).
- **Stop condition handled in-session:** at D9 I stopped and asked the owner to set the identity rather than ending the session; work resumed only after the re-check showed both values set.

## Security and privacy notes
- I did not open, list or read anything inside `owner-resources/` or `content-workbench/`. Their contents appear here only as the init script's own output. The two F20 read attempts were refused; those files had just been generated from kit templates (0 pre-existing items), so nothing private was at risk.
- **`Prince.jpeg` sits loose in `PrinceHQ/`**, outside both private folders. It was not opened or modified. It is outside the repository, so it cannot be committed from `platform/`, but it is not under the private-folder rules either.
- The privacy guard runs without gitleaks (missing), so only its built-in patterns apply.
- GitHub CLI is logged in with scopes `repo` and `workflow`: an agent here could push if allowed. The `git push` ask rule covers the usual command form only. The docs state that a Bash rule "isn't a security boundary" (`git -C . push` is not matched).
- The docs say Read and Edit deny rules apply to Claude's built-in file tools. Whether they also stop shell commands such as `cat ../owner-resources/...` was **not tested (Unverified)**. Claude Code has no OS sandbox on native Windows, so the AGENTS.md privacy rule remains the main control for shell access.
- Free RAM was under 1 GiB with two agents open.

## Problems encountered
- Global Git identity missing (stop condition D9); resolved by the owner. The first "set" answer was not reflected on disk; the second was.
- A plugin hook (context-mode) rewrites sub-agent prompts, so auto mode could not review the documentation-fetch agent call twice. I fetched the same two public documentation pages with the context-mode fetch tool instead.
- `rm -rf .scratch/guard-test` first failed with "Device or resource busy" because my shell was inside the folder; it succeeded on the second attempt.
- `wsl -l -v` returned exit code -1 when no distribution is installed (Git Bash reported 127); the PowerShell result is recorded.

## Known limitations
- A1.1 changed only the FXIL child's path and title. `folders.json` still says "Flagships (AXIIS, FIXL)" (`07-projects` purpose) and "FIXL / FXIL material ..." (FXIL purpose). The generated READMEs and the `START-HERE.md` folder table contain that text. The init script never overwrites, so re-running it will not refresh them.
- Ask rules for Git are prefix-based and best-effort (see Security notes).
- The `.env` rules are relative to the session's current directory (any depth below it); `.env` files elsewhere are not covered.
- Drive D: was not mounted during P0-01; the reported AXIIS location (`D:\Axiis`) was not checked.

## Remaining work
Outside this task's write scope; not changed:
- `environment.md` status line ("Partially known") and §3 ("one active agent at a time until the RAM upgrade is confirmed").
- `docs/status/roadmap.md:37` and the P0-00 report (lines 142, 489) still say "until the RAM upgrade is confirmed".
- `project-status.md` "Known issues" still says Claude Code may not be installed; the "Pre-commit privacy guard" row does not mention the P0-01 laptop test.
- ADR-0002 and ADR-0006 statuses were not changed, although D-02 is accepted and D-03 recorded.

## What the verifier should check first
1. `git rev-list --count main` is 1, and `git config --local core.hooksPath` is `.githooks`.
2. Re-run the seven E14 guard tests and E15 in a fresh scratch clone.
3. `node tools/workspace/init-workspace.mjs --check` → 0 missing.
4. That `C:\Users\princ\source\repos\PrinceHQ-apply.tmp` does not exist (the deviation above).
5. The `.claude/settings.json` deny rule, with a fresh Claude Code session started from `platform` and from a worktree path.
6. Re-run the Node, Git, Claude Code, Codex, RAM and disk commands against `environment.md` §2.

## Recommended next actions
- **Owner:** decide where `Prince.jpeg` belongs (for example `owner-resources/02-photographs/`), and move it yourself if so.
- **Owner:** decide D-04. There is no WSL distribution and only 8 GB of RAM, which supports native Windows for Phase 1 as §3 recommends.
- **Owner:** approve installing gitleaks (it strengthens the guard). Decide pnpm with the stack (D-05).
- **Architect:** update the FIXL text in `folders.json` purposes and fix the generated READMEs and `START-HERE.md` by hand. Write an ADR for the §6 concurrency rule. Refresh the stale "RAM upgrade" lines and ADR-0002/0006 statuses.
- Then run P0-02 (Codex, independent verification).
