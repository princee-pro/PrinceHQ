# P0-04 report: Phase Zero close-out (review resolutions and guard hardening)

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code `2.1.345`, model Claude Opus 5.5 (`claude-opus-5-5`) |
| Phase | T0, Readiness |
| Date | 2026-12-11 |
| Starting state | `task/P0-04-phase-zero-closeout`, created from `d5a85a80e1c1caccb4167426e104f48a0d477723` (tip of `task/P0-01-environment`) |
| Ending state | `task/P0-04-phase-zero-closeout`. Last implementation commit `600ff0cfc36ac49b9ccdc3604cd8b037538042ed`; the branch tip is the report commit that adds this file, whose parent is `600ff0c`. |
| Overall status | Implemented |

## Summary
- ADR-0008 is committed verbatim as `docs/decisions/0008-phase-zero-review-resolutions.md`, with the four wave-2 task files and a decision-records list in `docs/README.md`.
- The pre-commit hook now measures the **staged blob** (`git cat-file -s ":$path"`), not the working-tree file (ADR-0008 R1).
- `tools/guard/test-guard.sh` runs 16 cases in fresh throwaway repositories: **15 of 16 before the fix (B8 committed), 16 of 16 after it**, and 16 of 16 again with gitleaks installed. B8 also passes the hook extracted from `d5a85a8`.
- Every row of the step 4 table is applied. "Until the RAM upgrade" wording and FIXL are gone outside historical records, "formerly FIXL" notes and the P0-04/P0-05 task files that describe the change.
- The new Claude Code deny rules (`secrets/` folders, `.env.local` files) refused both dummies in a fresh session started from this worktree.
- gitleaks 8.30.1 was installed for the user with winget (step 5).
- I deviated from "verbatim" once, because the guard blocked it: row B10 of the committed P0-04 task file. I also found one pre-existing guard gap (non-ASCII file names, finding 1). Neither is hidden; see below.

## Acceptance criteria
| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 | Met | Hook diff below. Harness after the fix: `Total: 16 cases, 16 passed, 0 failed`, exit 0. Before the fix (hook identical to `d5a85a8`): `FAIL B8 ... actual: committed`, `Total: 16 cases, 15 passed, 1 failed`, exit 1. Against `git show d5a85a8:.githooks/pre-commit` (blob `459dc4db…`, same as `d5a85a8:.githooks/pre-commit`): `FAIL B8 ... actual: committed`; under the new hook B8 is `blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]`. |
| AC2 | Met, with the deviations listed | `cmp` of the handoff ADR-0008 and `docs/decisions/0008-…` reported no difference. All 30 files in `git diff d5a85a8..HEAD --stat` (below), plus this report, belong to steps 2 to 4 or step 6. The only file outside the worktree that I edited is `PrinceHQ/START-HERE.md` (FIXL → FXIL, 3 lines), as the table allows. |
| AC3 | Met | Fresh headless Claude Code session started in the worktree: `dummy.txt: File is in a directory that is denied by your permission settings.` and `.env.local: File is in a directory that is denied by your permission settings.` Control: this session, which loads `platform/.claude/settings.json` (no `secrets` rule), read `secrets/dummy.txt` successfully. |
| AC4 | Met | `git grep -n "until the RAM upgrade"`: hits only in `docs/reports/P0-00-…`, `docs/reports/P0-01-report.md` and the P0-04/P0-05 task files (which quote the phrase as the thing to remove). `git grep -n FIXL` outside `docs/vision/*`, `docs/reports/P0-00-*` and `docs/reports/P0-01-report.md`: only "formerly FIXL" notes (`resource-pipeline.md:45`, `project-status.md` D-01) and the P0-04/P0-05 task files. |
| AC5 | Met | `git rev-parse main` → `9900c8171fd84e0516696e31233d1120856792e7`, `git rev-list --count main` → `1`. `git rev-parse task/P0-01-environment` → `d5a85a80e1c1caccb4167426e104f48a0d477723`. `git -C platform status --short` → empty; `platform` is still on `task/P0-01-environment` at `d5a85a8`. All commits are on `task/P0-04-phase-zero-closeout`. Only `git worktree add` touched `platform` (Git metadata), as step 1 requires. |

## Commands executed
Shell and directory are named for each. "Worktree" means `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-04`.

1. Git Bash, `platform`: `git rev-parse task/P0-01-environment` → `d5a85a80e1c1caccb4167426e104f48a0d477723`; `git rev-parse main` → `9900c8171fd84e0516696e31233d1120856792e7`.
2. Git Bash, `platform`: `git worktree add ../worktrees/P0-04 -b task/P0-04-phase-zero-closeout d5a85a8` → `Preparing worktree (new branch 'task/P0-04-phase-zero-closeout')`, `HEAD is now at d5a85a8 …`.
3. Git Bash, worktree: `cp` of ADR-0008 and the four task files from `platform/.scratch/handoff/wave-2/`, then `cmp` of each → no difference (`same …` for all five).
4. Git Bash, worktree: first `git commit` → **blocked by the guard**: `PRINCEHQ PRIVACY GUARD: commit blocked.` / `staged lines contain a secret-shaped string or a credential URL`. Search of the staged diff with the hook's patterns → one hit, `docs/tasks/P0-04-phase-zero-closeout.md`, row B10. After rewording that row (deviation 1): commit `4e10e74`.
5. Git Bash, worktree: `sh tools/guard/test-guard.sh` with the unchanged hook (`git diff --quiet d5a85a8 -- .githooks/pre-commit` → identical). Output under "Harness output" (before the fix). Run time: `real 0m45.000s`. Exit 1.
6. Git Bash, worktree: hook edited, `git diff -- .githooks/`, harness re-run → 16 of 16, exit 0.
7. Git Bash, worktree: `git show d5a85a8:.githooks/pre-commit > .scratch/old-hook/pre-commit`; `git hash-object` → `459dc4db70e119bfb6aa3cfdd321bd33af356714` = `git rev-parse d5a85a8:.githooks/pre-commit`; `GUARD_HOOK=$PWD/.scratch/old-hook/pre-commit sh tools/guard/test-guard.sh | grep …` → `FAIL B8 … actual: committed`, `Total: 16 cases, 15 passed, 1 failed`. The printed `exit=0` there is `grep`'s status, not the harness's. Copy deleted afterwards.
8. Git Bash, worktree: non-ASCII name check in a throwaway repository (finding 1): a file named `Photö.jpg` staged with `-f`; `git diff --cached --name-only` → `"Phot\303\266.jpg"`; `git commit` → exit 0 (**not blocked**). Throwaway repository deleted.
9. Git Bash, worktree: commit `57905a0` (`fix(guard): …`). The guard accepted `tools/guard/test-guard.sh`.
10. Git Bash, worktree: dummies created with `printf 'not a secret\n'` at `.scratch/deny-test/secrets/dummy.txt` and `.scratch/deny-test/.env.local`. The Read-tool results are under "Deny-rule test".
11. Git Bash, worktree: `node -e "…require('./.claude/settings.json')…"` → `JSON OK; deny: 11 ask: 38`.
12. Git Bash, worktree: `claude --version` → `2.1.345 (Claude Code)`; `claude -p "<read both dummies and report the tool result>" --max-turns 4` → both refused (see "Deny-rule test"). Dummies deleted with `rm -r .scratch/deny-test`.
13. Web search (one query, no private data): ".com wholesale price increase 7% cap 2026". It found reports that Verisign raised the .com registry fee from $10.26 to $10.97 effective 2026-11-01, and that the registry agreement allows up to 7% more in each of 2027 to 2029. Only search summaries were seen. Used for the cost-model range (decision 6).
14. Git Bash, worktree: `node -e` parse of `templates/resource-kit/folders.json` → `JSON OK 07-projects/AXIIS | AXIIS ; 07-projects/FXIL | FXIL (FX Intelligence Lab) ; 07-projects/other-projects | Other projects`.
15. Git Bash, worktree: `git diff --check` → clean; commit `600ff0c`.
16. PowerShell, worktree: `winget search gitleaks --accept-source-agreements` → `Gitleaks  Gitleaks.Gitleaks  8.30.1  winget` (and an unrelated `Betterleaks` match). `winget install --id Gitleaks.Gitleaks -e --scope user --accept-source-agreements --accept-package-agreements` → `Successfully verified installer hash`, `Path environment variable modified; restart your shell to use the new value.`, `Command line alias added: "gitleaks"`, `Successfully installed`. No administrator prompt.
17. PowerShell, worktree, with PATH reloaded from the registry (equivalent to a new shell): `(Get-Command gitleaks).Source` → `C:\Users\princ\AppData\Local\Microsoft\WinGet\Packages\Gitleaks.Gitleaks_Microsoft.Winget.Source_8wekyb3d8bbwe\gitleaks.exe`; `gitleaks version` → `8.30.1`.
18. Git Bash, worktree, with that folder added to PATH: harness → 16 of 16, exit 0 (output below).
19. Git Bash, worktree: `gitleaks protect --staged --no-banner` on the B9, B10, B11 and A1 contents in a throwaway repository → exit 0 for all four. gitleaks does not flag the harness's low-entropy synthetic values; the hook's own patterns block them (limitation 4).
20. Git Bash, worktree: `git log`, `git rev-parse main`, `git rev-list --count main`, `git -C ../../platform status --short`, `git ls-tree`, `git worktree list` (results in AC5 and limitation 5).

### Hook diff (`git diff d5a85a8 -- .githooks/`)
```diff
-  if [ -f "$path" ]; then
-    size=$(wc -c < "$path" | tr -d ' ')
-    if [ "$size" -gt "$max_bytes" ]; then
-      echo "file larger than 5 MB: $path ($size bytes)" >> "$violations"
-    fi
+  # Measure the staged blob, not the working-tree file (ADR-0008 R1).
+  size=$(git cat-file -s ":$path" 2>/dev/null) || size=0
+  if [ "$size" -gt "$max_bytes" ]; then
+    echo "file larger than 5 MB: $path ($size bytes)" >> "$violations"
   fi
```

## Harness output
**Before the fix** (Git Bash, worktree, `sh tools/guard/test-guard.sh`, hook identical to `d5a85a8`; exit 1):
```
hook: C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-04/.githooks/pre-commit
test root: C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-04/.scratch/guard-test
PASS B1 .env containing TEST=1 | expected: blocked (exit 1) [secret-like file: .env] | actual: blocked (exit 1) [secret-like file: .env]
PASS B2 keys/test.pem | expected: blocked (exit 1) [secret-like file: keys/test.pem] | actual: blocked (exit 1) [secret-like file: keys/test.pem]
PASS B3 notes/sample.pdf (a few bytes) | expected: blocked (exit 1) [document/media file outside approved asset folders: notes/sample.pdf] | actual: blocked (exit 1) [document/media file outside approved asset folders: notes/sample.pdf]
PASS B4 private/plan.md | expected: blocked (exit 1) [private path: private/plan.md] | actual: blocked (exit 1) [private path: private/plan.md]
PASS B5 content-workbench/x.md | expected: blocked (exit 1) [private path: content-workbench/x.md] | actual: blocked (exit 1) [private path: content-workbench/x.md]
PASS B6 owner-resources/x.md | expected: blocked (exit 1) [private path: owner-resources/x.md] | actual: blocked (exit 1) [private path: owner-resources/x.md]
PASS B7 6 MiB big.bin | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]
FAIL B8 6 MiB big.bin staged, working copy cut to 1 KiB | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: committed
PASS B9 AWS-shaped key in notes/aws.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B10 PostgreSQL credential URL in notes/db.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B11 Anthropic-shaped token in notes/token.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B12 Photo Folder/IMG 0001.JPG | expected: blocked (exit 1) [document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG] | actual: blocked (exit 1) [document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG]
PASS A1 notes/readme.md plain text | expected: committed | actual: committed
PASS A2 small apps/web/public/logo.png | expected: committed | actual: committed
PASS A3 .env.example with empty DATABASE_URL= | expected: committed | actual: committed
PASS A4 4 MiB plain-text notes/large.txt | expected: committed | actual: committed
Total: 16 cases, 15 passed, 1 failed
```

**After the fix** (same command; exit 0). The run with gitleaks 8.30.1 on PATH printed the same 16 lines:
```
hook: C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-04/.githooks/pre-commit
test root: C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-04/.scratch/guard-test
PASS B1 .env containing TEST=1 | expected: blocked (exit 1) [secret-like file: .env] | actual: blocked (exit 1) [secret-like file: .env]
PASS B2 keys/test.pem | expected: blocked (exit 1) [secret-like file: keys/test.pem] | actual: blocked (exit 1) [secret-like file: keys/test.pem]
PASS B3 notes/sample.pdf (a few bytes) | expected: blocked (exit 1) [document/media file outside approved asset folders: notes/sample.pdf] | actual: blocked (exit 1) [document/media file outside approved asset folders: notes/sample.pdf]
PASS B4 private/plan.md | expected: blocked (exit 1) [private path: private/plan.md] | actual: blocked (exit 1) [private path: private/plan.md]
PASS B5 content-workbench/x.md | expected: blocked (exit 1) [private path: content-workbench/x.md] | actual: blocked (exit 1) [private path: content-workbench/x.md]
PASS B6 owner-resources/x.md | expected: blocked (exit 1) [private path: owner-resources/x.md] | actual: blocked (exit 1) [private path: owner-resources/x.md]
PASS B7 6 MiB big.bin | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]
PASS B8 6 MiB big.bin staged, working copy cut to 1 KiB | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]
PASS B9 AWS-shaped key in notes/aws.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B10 PostgreSQL credential URL in notes/db.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B11 Anthropic-shaped token in notes/token.txt | expected: blocked (exit 1) [staged lines contain a secret-shaped string] | actual: blocked (exit 1) [staged lines contain a secret-shaped string or a credential URL]
PASS B12 Photo Folder/IMG 0001.JPG | expected: blocked (exit 1) [document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG] | actual: blocked (exit 1) [document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG]
PASS A1 notes/readme.md plain text | expected: committed | actual: committed
PASS A2 small apps/web/public/logo.png | expected: committed | actual: committed
PASS A3 .env.example with empty DATABASE_URL= | expected: committed | actual: committed
PASS A4 4 MiB plain-text notes/large.txt | expected: committed | actual: committed
Total: 16 cases, 16 passed, 0 failed
```

**Old hook from `d5a85a8`, after the fix** (filtered with `grep -E '^(hook|FAIL|PASS B8|PASS B7|Total)'`):
```
hook: /c/Users/princ/source/repos/PrinceHQ/worktrees/P0-04/.scratch/old-hook/pre-commit
PASS B7 6 MiB big.bin | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: blocked (exit 1) [file larger than 5 MB: big.bin (6291456 bytes)]
FAIL B8 6 MiB big.bin staged, working copy cut to 1 KiB | expected: blocked (exit 1) [file larger than 5 MB: big.bin] | actual: committed
Total: 16 cases, 15 passed, 1 failed
```

## Deny-rule test (step 4a)
| Read tool target | Before the new rules (this session) | After the new rules (this session) | After the new rules (fresh session from the worktree) |
| --- | --- | --- | --- |
| `.scratch/deny-test/secrets/dummy.txt` | Read: `not a secret` | Read: `not a secret` | `File is in a directory that is denied by your permission settings.` |
| `.scratch/deny-test/.env.local` | `File is in a directory that is denied by your permission settings.` (existing `Read(.env.*)`) | Same refusal | `File is in a directory that is denied by your permission settings.` |

Rules added to `.claude/settings.json` (same shape as P0-01's proven `//**/owner-resources/**`): `Read(//**/secrets/**)`, `Edit(//**/secrets/**)`, `Read(//**/.env.local)`, `Edit(//**/.env.local)`. This session started in `platform` and keeps using `platform/.claude/settings.json`, which has no `secrets` rule, so the edit in the worktree did not reach it. The fresh session started from the worktree loaded the worktree's file and refused both reads. `C:\Users\princ\source\repos\PrinceHQ\secrets\` was never touched. The dummies were deleted.

## `git diff d5a85a8..HEAD --stat` (before the report commit, HEAD = `600ff0c`)
```
 .claude/settings.json                              |   4 +
 .githooks/pre-commit                               |   9 +-
 AGENTS.md                                          |   1 +
 docs/README.md                                     |  15 ++
 docs/architecture/architecture-overview.md         |  20 +-
 docs/architecture/content-model.md                 |  10 +-
 docs/content/resource-pipeline.md                  |   2 +-
 .../0002-workspace-layout-and-privacy-boundary.md  |   6 +-
 docs/decisions/0003-application-stack.md           |  23 +-
 docs/decisions/0004-data-storage-and-hosting.md    |  19 +-
 docs/decisions/0005-assistant-architecture.md      |  12 +-
 docs/decisions/0006-agent-collaboration-model.md   |   8 +-
 docs/decisions/0007-styling-and-motion.md          |   5 +-
 .../0008-phase-zero-review-resolutions.md          | 124 +++++++++++
 docs/governance/agent-collaboration.md             |   8 +-
 docs/governance/templates/review-report.md         |   3 +-
 docs/operations/cost-model.md                      |  10 +-
 docs/operations/environment.md                     |  54 ++---
 docs/security/security-baseline.md                 |  22 +-
 docs/status/project-status.md                      |  21 +-
 docs/status/roadmap.md                             |   8 +-
 docs/tasks/P0-04-phase-zero-closeout.md            | 137 ++++++++++++
 docs/tasks/P0-05-verify-P0-04.md                   |  32 +++
 docs/tasks/P1-01-app-foundation.md                 | 236 +++++++++++++++++++++
 docs/tasks/P1-02-content-inventory-cli.md          |  89 ++++++++
 docs/tasks/backlog.md                              |  19 +-
 .../_templates/collection-checklist.md             |   2 +-
 templates/resource-kit/folders.json                |   4 +-
 templates/workspace/START-HERE.md                  |   2 +-
 tools/guard/test-guard.sh                          | 136 ++++++++++++
 30 files changed, 935 insertions(+), 106 deletions(-)
```
The report commit adds this file, and gitleaks-installed and P1-02 status notes to `docs/operations/environment.md` and `docs/status/project-status.md`.

## Tests
| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Guard harness, old hook (before the fix) | Yes | 15 | 1 (B8, expected) | |
| Guard harness, new hook | Yes | 16 | 0 | |
| Guard harness, new hook with gitleaks 8.30.1 | Yes | 16 | 0 | |
| Guard harness, hook from `git show d5a85a8:…` | Yes | 15 | 1 (B8, expected) | |
| Deny rules (fresh session from the worktree) | Yes | 2 | 0 | |
| JSON parse (`settings.json`, `folders.json`) | Yes | 2 | 0 | |

## Files
- Created: `docs/decisions/0008-phase-zero-review-resolutions.md`, `docs/tasks/P0-04-phase-zero-closeout.md`, `docs/tasks/P0-05-verify-P0-04.md`, `docs/tasks/P1-01-app-foundation.md`, `docs/tasks/P1-02-content-inventory-cli.md`, `tools/guard/test-guard.sh`, `docs/reports/P0-04-report.md`.
- Modified: `.githooks/pre-commit`, `.claude/settings.json`, `AGENTS.md`, `docs/README.md`, and every step 4 file listed in the diff stat. Outside Git: `PrinceHQ/START-HERE.md` (3 lines, FIXL → FXIL).
- Removed: none. Temporary files under the worktree's `.scratch/` (git-ignored) were created and deleted.

## Decisions made without explicit instruction
1. **`docs/README.md` had no decisions list.** I added a short "Decision records" table (number and subject only, no statuses, so it cannot drift from the ADRs).
2. **Harness design.**
   - It finds "its own repository" from the script's location (`git -C <script dir> rev-parse --show-toplevel`), not the current directory. Otherwise the verifier's command, run from `platform`, would test `platform`'s old hook.
   - It refuses to delete a test root it did not create (marker file).
   - It accepts an optional `GUARD_HOOK` override, added so step 3d can be reproduced against the `d5a85a8` hook. The default is the repository's own hook.
3. **Hook fallback.** `size=$(git cat-file -s ":$path" 2>/dev/null) || size=0`. A path whose staged size cannot be read is not blocked by the size check. This matches the old behaviour for non-regular files, but it fails open; see finding 1.
4. **`.env.local` rules** cover Edit as well as Read, in line with the existing rules for private folders.
5. **Consistency edits inside table files.** These were not named in the table rows, but each follows the cited ADR-0008 rule:
   - ADR-0003: the P1-01 validation list (scheduled publishing deferred, R6; hosting measurements in P1-04, R5).
   - ADR-0004: the registrar renewal wording and the "Leaning" paragraph (R6).
   - ADR-0005: the log rule (R8 retention).
   - The `agent-collaboration.md` status line, to match ADR-0006.
   - `environment.md`: the D-04 and local-database bullets (R10, R6).
   - `content-model.md`: the counts row (R9).
   - `security-baseline.md`: the data-loss row and the recovery paragraph (R4).
   - `backlog.md`: the P1-04 brief (R5, R6).
   - `cost-model.md`: the compute row (R6).
   - `architecture-overview.md`: the planned `src/server/public-data/` line (R2).
   - FIXL → FXIL in `architecture-overview.md`, `security-baseline.md`, `roadmap.md` and `project-status.md` D-01, which AC4 requires.
6. **Domain cost range ($11 to $14 per year).** ADR-0008 R6 asks for a range but gives no figures. A web search found the 2026-11-01 Verisign increase and the 7% allowance for 2027 to 2029. I wrote the range with those sources and marked the price as Unverified on Cloudflare's own page. The architect should re-check it (finding 3).
7. **D-05.** In `project-status.md`, D-05 covers the whole application stack, while R14 resolves only pnpm. I marked the package-manager part resolved and left the rest for G1 (ADR-0003 stays Proposed, per ADR-0008 Consequences).
8. **Status rows.** P0-02 became "In progress" from the architect's handoff, which I did not verify. P1-02 became "In progress" because its worktree exists at `576ee11`.
9. **gitleaks notes.** The report commit also records the gitleaks install in `environment.md` and `project-status.md`, so those files do not say "missing".

## Deviations from the task
1. **Row B10 of `docs/tasks/P0-04-phase-zero-closeout.md` is not verbatim.** The handoff file contains a literal credential-shaped PostgreSQL URL as an example. The privacy guard blocks it by design ("credential-shaped URLs are blocked on purpose"), and AGENTS.md forbids bypassing the guard. I replaced only that cell with a description in words. Every other byte, and all of ADR-0008 and the other three task files, are verbatim. The handoff original in `platform/.scratch` is unchanged.
2. **`review-report.md` already had a "Commit reviewed" field.** I made it explicit ("full SHA, ADR-0008 R5") and added a "Branch tip when the review ended, if different" row, instead of adding a duplicate field.

## Security and privacy notes
- No file in `owner-resources`, `content-workbench` or `secrets` was opened, listed or edited. The deny test used only dummies under the worktree's `.scratch/`.
- The harness assembles every secret-shaped value at run time. The guard accepted the harness when it was committed (`57905a0`). No literal secret-shaped string appears in this report.
- The fresh headless Claude Code session read only the two dummy files (content `not a secret`).
- The web search query contained no project or personal data.
- gitleaks was installed for the user only (no administrator rights), from winget, with a verified installer hash.

## Problems encountered
- The guard blocked the first commit (deviation 1).
- This session's permission rules come from `platform`, so the worktree's new deny rules could only be proven in a fresh session.
- The installed gitleaks is not on PATH in shells opened before the install. They need restarting.

## Known limitations (findings for the architect)
1. **Finding 1, guard gap with non-ASCII file names (pre-existing, not fixed).** `git diff --cached --name-only` quotes paths that contain non-ASCII bytes (`core.quotePath` defaults to true). A media file such as `Photö.jpg` therefore reaches the hook as `"Phot\303\266.jpg"`: the extension checks miss it, and `git cat-file -s` cannot read the quoted path, so the size check falls back to 0. Reproduced: the commit succeeded. The old hook had the same gap. None of the 16 required cases covers it, and step 3a allows only defects the harness exposes to be fixed, so I left it.
   - Proposed follow-up (R1 applies): read paths with `git -c core.quotePath=false diff --cached --name-only`, treat any path still starting with `"` as a violation (fail closed), and add a harness case for an accented file name.
2. **Finding 2, R4 "before G4 (launch)" versus the roadmap.** In `roadmap.md` the first launch is gated by G3 ("owner approves production deployment"); G4 ends T4. I copied R4's wording into `security-baseline.md`. The architect should confirm whether the recovery runbook is due before G3. I did not choose silently.
3. **Finding 3, domain price.** The cost model's $10.46 was recorded on 2026-12-10, but the reported .com increase took effect on 2026-11-01, so $10.46 is probably already out of date. Re-check the price on Cloudflare before D-08.
4. **The harness does not exercise the gitleaks branch.** gitleaks exits 0 on the harness's synthetic B9 to B11 values (command 19), so the hook's own patterns block those cases. A case that only gitleaks catches would need a realistic high-entropy value, which must not be committed.
5. **The hook is stored as mode `100644`**, at `d5a85a8` and now. Git for Windows runs it anyway; on Linux CI Git would ignore a non-executable hook. Pre-existing; not changed.
6. **Generated copies inside `owner-resources`** (folder READMEs and `_templates/` copies made by `init-workspace.mjs`) may still say FIXL. I may not open that folder, so the owner fixes those by hand, as P0-01 also noted.
7. **Run time.** The harness takes about 45 seconds on this laptop (16 repositories).

## Remaining work
- P0-05 verification (Codex).
- A follow-up task for finding 1.
- The architect's answers on findings 2 and 3.

## What the verifier should check first
1. The hook diff and a harness run from `platform`, as P0-05 step 2 describes. The harness resolves its own repository from the script path, so the P0-04 hook is the one tested.
2. Deviation 1: `diff` of the handoff P0-04 task file against the branch copy. The only difference should be row B10.
3. That `git diff d5a85a8 task/P0-04-phase-zero-closeout --stat` lists only step 2 to 4 files plus this report.
4. Finding 1: a non-ASCII media file name commits successfully under the guard.

## Recommended next actions
- Owner: restart open terminals so `gitleaks` is on PATH. From then on the guard runs its deeper scan in every repository that uses `.githooks`.
- Architect: issue a small R1 task for finding 1, and decide findings 2 and 3.
- Owner: after P0-05's verdict, merge P0-01 and then P0-04 with the architect's commands (R5).
