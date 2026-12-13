# P0-06 report: Review corrections

| Field | Value |
| --- | --- |
| Agent (tool and model) | Codex (GPT-6) |
| Phase | T0, Readiness close-out |
| Date | 2026-12-11 |
| Starting state | Clean `task/P0-06-review-corrections` at `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43` |
| Ending state | `task/P0-06-review-corrections`. Implementation tip before this report is `689a9aefd7424f05f45a9d34d5f71a40b03809a5`. Review the branch tip containing this report. |
| Overall status | Implemented. AC1 is partially verified and AC4 is unmet. Independent verification is pending. |

## Summary

Recorded ADR-0009 and the five supplied wave-3 handoffs byte for byte.
Corrected staged-path handling and staged-size validation in the pre-commit guard.
The corrected guard passed 20 cases. Git for Windows rejected the newline path at staging, so B16 was skipped.
Git records both guard scripts as executable.
Applied the documentation amendments, including the G3 recovery gate and the single public-data read path.
The P1-01 status row matches the pinned base.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 | Partial | The corrected hook blocked B13, B14 and B15 with the required diagnostics. B1–B12 and A1–A5 passed. Git rejected the B16 path at staging. The requested old-hook replay is Unverified in this task. |
| AC2 | Met | `git ls-files -s` records mode `100755` for both files. |
| AC3 | Met | The implementation diff below covers the 19 paths named in steps 1–3. Step 4 adds this report. |
| AC4 | Not met | `git diff --check f6053ea..HEAD` exited 1 for three trailing spaces on a blank line at `docs/tasks/P1-01-V-verify-P1-01.md:36`. The file is a verbatim copy. The two C7 cleanups and the documentation amendment diff passed their whitespace checks. |

## Commands executed

PowerShell commands ran from `C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-06`. The guard harness and shell syntax checks ran from the same directory in Git Bash. Each commit followed staging and the applicable checks.

- `git status --short --branch` and `git rev-parse HEAD --show-toplevel` confirmed the clean task branch, pinned SHA and worktree. `git config --get core.hooksPath` returned `.githooks`.
- `Copy-Item -LiteralPath` and `Get-FileHash -LiteralPath` copied and compared the six handoff files. A second check using `git hash-object --no-filters` on the source files and `git rev-parse` on the committed blobs matched all six files byte for byte.
- `sh -n .githooks/pre-commit && sh -n tools/guard/test-guard.sh` exited 0 in Git Bash.
- `sh tools/guard/test-guard.sh` initially stopped at scratch-root creation. Git Bash reported `mkdir: cannot create directory ‘C:/Users/princ’: Permission denied`. The harness ran in the same intended worktree directory using its existing override, `GUARD_TEST_DIR=.scratch/guard-test sh tools/guard/test-guard.sh`, and exited 0. The full final run is below.
- With owner approval, `git add` staged each commit's named paths. `git update-index --chmod=+x -- .githooks/pre-commit tools/guard/test-guard.sh` set the executable modes.
- A PowerShell line comparison against `git show` at `f6053ea` confirmed the P1-01 status row matches the base. The focused `git diff` on the C7 files showed two whitespace-only changes.
- `git diff --cached --check` found the supplied whitespace in the first commit and passed before the guard commit. The unstaged documentation amendment passed `git diff --check`. The cumulative `git diff --check f6053ea..HEAD` reported only the supplied whitespace.
- `git commit` produced the three implementation commits shown by `git log -3 --format='%H %s'`.

```text
689a9aefd7424f05f45a9d34d5f71a40b03809a5 docs(P0-06): apply ADR-0009 amendments
fb654d3461df212357f6be92eb435a3a95b30347 fix(guard): lossless staged path handling, fail-closed size, executable mode
271f033180d3f097a2153e7ce1a31f40869d8d79 docs(P0-06): add ADR-0009 and wave-3 task files
```

### Corrected hook harness output

```text
hook: C:/Users/princ/source/repos/PrinceHQ/worktrees/P0-06/.githooks/pre-commit
test root: .scratch/guard-test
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
PASS B13 notes/Café.jpg (synthetic bytes) | expected: blocked (exit 1) [document/media file outside approved asset folders: notes/Café.jpg] | actual: blocked (exit 1) [document/media file outside approved asset folders: notes/Café.jpg]
PASS B14 notes/résumé.pdf (a few bytes) | expected: blocked (exit 1) [document/media file outside approved asset folders: notes/résumé.pdf] | actual: blocked (exit 1) [document/media file outside approved asset folders: notes/résumé.pdf]
PASS B15 vendor/sub gitlink with missing object | expected: blocked (exit 1) [cannot determine staged size: vendor/sub] | actual: blocked (exit 1) [cannot determine staged size: vendor/sub]
SKIP B16 index path containing a newline | not creatable on this platform
PASS A1 notes/readme.md plain text | expected: committed | actual: committed
PASS A2 small apps/web/public/logo.png | expected: committed | actual: committed
PASS A3 .env.example with empty DATABASE_URL= | expected: committed | actual: committed
PASS A4 4 MiB plain-text notes/large.txt | expected: committed | actual: committed
PASS A5 notes/naïve-notes.md plain text | expected: committed | actual: committed
Total: 21 cases, 20 passed, 0 failed, 1 skipped
```

### Old hook evidence

The old-hook replay in step 2d is Unverified in this task. ADR-0009 records that both Wave 2 reviews observed an accented JPEG and PDF commit under the old hook. This report records fresh harness evidence for the corrected hook only.

### Executable modes

Output of `git ls-files -s .githooks/pre-commit tools/guard/test-guard.sh` from the task worktree in PowerShell.

```text
100755 b8ec0db832933a50f594a72275a44e59e26b15dd 0	.githooks/pre-commit
100755 3e5448e82ea5b1457d74196ffcd98f4cfa1328f1 0	tools/guard/test-guard.sh
```

### Implementation diff

Output of `git diff f6053ea..HEAD --stat` from the task worktree in PowerShell, before creating this report.

```text
 .githooks/pre-commit                               | 91 +++++++++++++++-------
 docs/README.md                                     |  1 +
 docs/architecture/architecture-overview.md         | 20 ++---
 docs/architecture/content-model.md                 |  4 +-
 docs/decisions/0005-assistant-architecture.md      |  3 +
 .../0008-phase-zero-review-resolutions.md          |  2 +-
 docs/decisions/0009-wave-2-review-corrections.md   | 71 +++++++++++++++++
 docs/governance/agent-collaboration.md             |  4 +-
 docs/operations/environment.md                     |  2 +-
 docs/security/security-baseline.md                 |  8 +-
 docs/status/project-status.md                      | 14 +++-
 docs/status/roadmap.md                             |  2 +-
 docs/tasks/P0-06-V-verify-P0-06.md                 | 32 ++++++++
 docs/tasks/P0-06-review-corrections.md             | 88 +++++++++++++++++++++
 docs/tasks/P1-01-V-verify-P1-01.md                 | 52 +++++++++++++
 docs/tasks/P1-01-run-notes.md                      | 24 ++++++
 docs/tasks/P1-02-V-verify-P1-02.md                 | 31 ++++++++
 docs/tasks/P1-02-content-inventory-cli.md          |  2 +-
 tools/guard/test-guard.sh                          | 41 ++++++++--
 19 files changed, 432 insertions(+), 60 deletions(-)
```

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Corrected guard harness | Yes | 20 | 0 | B16 skipped after Git for Windows reported an invalid index path containing a newline. |
| Shell syntax | Yes | 2 scripts | 0 | |
| Old-hook replay | No | | | Unverified in this task. |
| Optional gitleaks scan | No | | | `command -v gitleaks` produced no path in this Git Bash session. The built-in scanner ran. |

## Files

- Created ADR-0009, five verbatim task handoffs and this report.
- Modified the two guard scripts, the documentation index and the ten files in the documentation amendment step.
- Removed files: none.

## Decisions made without explicit instruction

- The hook writes Git's NUL-separated path list to a temporary file and counts LF bytes in that raw stream. Every record separator is a NUL, so any LF at this point belongs to a path. The hook blocks before converting separators if any LF is present. Otherwise, `tr` converts only NULs to LFs, and POSIX `IFS= read -r` reads each path without trimming spaces or interpreting backslashes. The byte-oriented control check recognizes ASCII controls and UTF-8 encodings of U+0080 through U+009F. The extension and name checks use an ASCII-lowercased copy. Git lookups and diagnostics use the original path.
- B16 skips only when the index command reports an invalid path. Other setup errors fail the harness.
- Preserved the supplied whitespace because the handoff requires byte-identical copies. Fixing AC4 requires a corrected source handoff or permission to normalize that line.

## Deviations from the task

- Step 2d remains Unverified in this run.
- The successful harness used the existing `GUARD_TEST_DIR` setting with a relative path to the specified scratch root.
- AC4 remains unmet for the supplied whitespace.

## Security and privacy notes

The harness used synthetic files in throwaway repositories within the task worktree. Repository commits ran with the configured pre-commit hook. The work stayed local to the task branch.

## Problems encountered

Git Bash could not create the absolute scratch path in the sandbox. Its relative spelling succeeded and resolved to the same worktree directory. The first staged whitespace check identified the verbatim handoff conflict.

## Known limitations

The optional scanner depends on PATH. The Windows harness established that Git refused the B16 index path, so the B16 hook assertion remains Unverified on this platform.

## Remaining work

P0-06-V independent verification and disposition of the two acceptance gaps remain pending.

## What the verifier should check first

Confirm the review tip, compare the source copies, inspect the NUL parsing and check both executable modes. Review the C7 whitespace fixes separately from the supplied handoff whitespace at line 36.

## Recommended next actions

P0-06-V follows P1-02-V and the report commit, as specified in its handoff.
