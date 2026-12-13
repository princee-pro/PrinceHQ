# P1-02-V review: Content inventory CLI

| Field | Value |
| --- | --- |
| Verifier (tool and model) | Claude Code (Claude Opus 5.5) |
| Date | 2026-12-11 |
| Commit reviewed | `576ee11d56db2efb708bbea0588a4435f2618715` on `task/P1-02-content-inventory`. The tip equals the commit named in the handoff, so there was no extra difference to review. |
| Verdict | **Changes required** |

## Method

- All commands ran from `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-02`, with Node v24.24.0 on native Windows 11. I wrote nothing to tracked files. Fixtures are synthetic and live under `.scratch\p102v\`, which Git ignores (`.gitignore:64`). I committed nothing.
- I read `AGENTS.md`, the implementer's report and every file in the diff, line by line. The task file `docs/tasks/P1-02-content-inventory-cli.md` is **not on the P1-02 branch**: the branch was cut from `d5a85a8`, before the file was committed. I used the copy on `task/P0-06-review-corrections`, which is byte-identical to `platform/.scratch/handoff/wave-2/P1-02-content-inventory-cli.md`. The copies on P0-04 and P1-01 differ from it only by trailing whitespace on one line.
- I never ran the tool against the real `owner-resources`, `content-workbench` or `secrets`. Every path-guard probe used `--dry-run`, so a failed guard could not have written anything.
- My own checks are in a script outside the repository: `C:\Users\princ\AppData\Local\Temp\claude\s\149232130063\scratchpad\verify-p102.mjs`. It has an independent RFC 4180 parser, an fs and child-process probe loaded with `--require`, a kill-before-rename hook, an Excel-style file lock, and timing runs.

## Acceptance criteria, checked independently

| Criterion | Verdict | Your evidence |
| --- | --- | --- |
| 1. Tests: `node --test tools/content/` | Pass | `tests 13 · pass 13 · fail 0`, exit 0, 16.0 s (the report says about 65 s). |
| 2a. File data is read only into the hash stream | Pass | `inventory-files.mjs:179-201`: `readSync` into a reused buffer, then only `hash.update`. The only other file reads are the inventory CSV (`inventory.mjs:57`) and the template (`inventory-csv.mjs:4-5`). The probe found no read of a resource file other than `hashFile`'s `openSync`. |
| 2b. Nothing under `90-restricted` or `_templates` is listed or opened | Pass | The name filter runs before any `lstat`, walk or hash (`inventory-files.mjs:101, 111-113, 212-216`). It is case-insensitive, strips trailing dots and spaces on Windows, and applies at any depth. Option paths are refused before and after `realpath` (`:119-123, 137, 154`). Probe result: 118 fs and child-process calls with 0 touching `90-restricted`, `a/90-restricted`, `b/90-RESTRICTED`, `_templates`, `c/_Templates`, a junction or its target. PowerShell children ran only in `<root>`, `a`, `b`, `c` and `d`. The CSV held only `d/ok.txt` and `visible.txt`, with no hash of the secret marker. |
| 2c. Symlinks and junctions are not followed | Pass, with one part Unverified | The `Dirent` type filter (`:213`), the `lstat` recheck (`:219-226`) and the dev/ino match after open (`:183`) all apply. Option paths with a link segment are refused (`:146`). I confirmed a directory junction at runtime. A **file symlink is Unverified at runtime**: creating one failed with `EPERM` (no Developer Mode), so that case rests on code reading only. |
| 2d. Default output prints counts only | Pass | `inventory.mjs:74-79`. At runtime stdout was exactly one line, `scanned=2 new=2 changed=0 missing=0 duplicates=0 skipped=7`. Paths appear only with `--verbose`. |
| 2e. Error messages carry no paths or contents | Pass | `inventory.mjs:82-91` prints a fixed stage message, and every `UsageError` text is static. I triggered invalid UTF-8, a short row, a stale lock, an output held open by another process, and nine path refusals; all were generic. One residual case: an error while the modules load (template read at `inventory-csv.mjs:5`, `realpath` at `inventory.mjs:10`) would print a Node stack with repository paths, but no owner data. |
| 2f. Refuses `--root` or `--out` in the repository, except under `.scratch` | Pass | `inventory-files.mjs:125-134, 161`. Exit 2 for: `docs`, the repository root, `.scratch` itself, `.scratch\..\docs`, the 8.3 short path (`WORKTR~1`), `\\localhost\C$\…` for both root and out, another checkout (`platform\docs`), and `90-restricted.` with a trailing dot. A `\\?\` path fails closed with exit 1 (`lstat('\\?\C:\')` throws `EISDIR`). |
| 3a. Own case: rename between runs | **Fail against the handoff's expectation** | The old row is kept with `missing since 2026-12-11` and the new row is `R-0003 new`, but it has **no `duplicate of R-0001` note**. See finding 2. |
| 3b. Own case: Excel-style CSV (BOM, CRLF, LF inside cells) | Pass | A no-op rerun is byte-identical. After a content change plus a new file, the output equals the expected bytes exactly: only `sha256` and `size_bytes` change, the note is appended and the new row arrives with CRLF. The `.bak` equals the edited original. |
| 4. Atomic write and lock | Pass, with notes | See finding 3. A process killed before either rename leaves the old, complete CSV and a consistent backup. It also leaves an orphaned temporary file and a stale lock. |
| 5. Scope | Pass | `git diff d5a85a8 576ee11 --stat` touches only `tools/content/**` (6 files), `docs/reports/P1-02-report.md` and `docs/content/resource-pipeline.md`. On P1-01 (`1fefbb1`), `pnpm-workspace.yaml` lists only `apps/*`, so `tools/content/package.json` cannot join the workspace. Its only role is to let `node --test tools/content/` resolve the directory. |
| 6. Never against real data | Pass for this review | Only synthetic fixtures were used. Finding 1 shows that the **test suite** breaks this rule after the merge. |

## Findings

| # | Severity | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | **blocker** | **Run from a checkout named `platform`, the test suite runs the CLI against the real private folders.** The test "requires both paths outside platform" calls the real entry point with `[]`, `--root` only and `--out` only (`inventory.test.mjs:290-298`). In a folder named `platform`, `inventory.mjs:26-29` fills in `../owner-resources` and `../content-workbench/inventory/resource-inventory.csv`. After the merge, `node --test tools/content/` from `PrinceHQ/platform` makes the agent's process list and hash every file in the real `owner-resources` (AGENTS.md rule 1) and **write** the real inventory and its `.bak`. The remaining loop runs would mark every real row `missing since` and write real paths into the repository's `.scratch`. Today they are skipped only because the first assertion throws. | I reproduced it on a synthetic layout, `.scratch\p102v\hazard\{platform,owner-resources,content-workbench}`. The test failed (`actual: 0, expected: 2`) after the CLI had hashed the synthetic private file and rewritten the synthetic inventory: `sha256 0000 → a68eec…`, `"Owner curated note\ncontent changed 2026-12-11"`, and a new `.bak`. | Never run the real entry point with missing options. Run this test on a copy of the CLI in a folder not named `platform`, as the defaults test at `:300-313` already does. Add a regression test that runs the suite from a synthetic `platform` folder and asserts that the sibling folders are untouched. |
| 2 | major | **A rename loses the link to the owner's annotations.** Missing rows are skipped before the duplicate index is built (`inventory-rows.mjs:113-121`), so a renamed file gets a fresh row with default `verification_status`, `publication_status` and `sensitivity`. Nothing points back to the old row, where the owner's `source`, verification and `sensitivity` decisions live. The handoff expects a `duplicate of` note. The implementer recorded the "present rows only" reading as a decision. The task's "Same hash at two paths" wording is ambiguous. | Rename case: `run2 scanned=2 new=1 changed=0 missing=1 duplicates=0`, and the new row's notes are `""`. | The lead architect decides. Either include missing rows in the hash index, which gives `duplicate of R-0001` on the renamed row, or add a distinct `possibly renamed from R-xxxx` note. |
| 3 | minor | **A killed run blocks every later run, and the owner is never told how to recover.** The lock is removed only in `finally` (`inventory.mjs:49-55, 71-73`). After a kill, each run exits 1 with `Inventory could not lock the output.`, which gives no hint. The usage section in `resource-pipeline.md` never mentions deleting the `.lock`. Orphaned `.inventory-<uuid>.tmp` files, each holding a full inventory copy, are never cleaned up. `atomicWrite` (`inventory-files.mjs:234-248`) never calls `fsync` before the rename, so the write is safe against a kill but not guaranteed against power loss (the `.bak` limits the damage). | I killed the process before the rename of the `.csv`, and separately before the rename of the `.bak`. In both cases the CSV stayed the old, complete version, one `.tmp` remained (it parses) and the `.lock` remained. The next run exited 1. After I deleted the lock by hand, the run finished and the orphaned `.tmp` remained. | Document the recovery step (and the lock file name) in the usage section and in the lock error text, without a path. Optionally clean up stale `.inventory-*.tmp` files while holding the lock, and `fsync` before renaming. |
| 4 | minor | **Each directory costs one PowerShell start, about 0.33 s.** See `inventory-files.mjs:165-177, 209`. The owner's usage section gives no duration, although AGENTS.md asks for one when a step takes more than a minute or two. | Dry run: 40 files in 1 folder took 496 ms; 40 files in 40 folders took 13,540 ms. A tree with a few hundred folders takes minutes. | State the expected duration in the usage section. Consider one PowerShell call per scan that lists hidden entries without descending into excluded folders. |
| 5 | note | **Edge cases in CSV handling and dates.** A trailing blank line (a common hand edit) is refused with a generic `could not read the inventory CSV` (exit 1). It fails closed, but the owner gets no hint. An all-quoted file keeps its values, but its quoting is normalised on the next write. Mixed line endings are normalised to the first one. Dates are UTC (`inventory.mjs:62`), so a run between midnight and about 02:00 local time records the previous day. | Excel cases 2c, 2d and 2e in the script output. | Document the first two. Consider tolerating trailing blank lines. Accept UTC, or use the local date. |

## Claims in the implementer's report that you could not confirm

- "On the implementer's Windows run it took about 65 seconds": I measured 16.0 s. This is not a defect.
- Node `v24.20.0`: I ran `v24.24.0`.
- "The real resource, workbench and secrets directories were neither opened nor listed": I cannot verify the implementer's past actions. Since the implementer ran only from the `P1-02` worktree (not named `platform`), finding 1 could not have fired during their session.
- The task file was "read" from the handoff: it is not in the branch, so this is consistent.

## Security and privacy check
- [x] No private paths or secrets in the diff. The only local path is the worktree path in the report, the same convention the task files use.
- [x] Write scope respected
- [x] No controls weakened in the code. Finding 1 is a test-design hazard that will breach the privacy boundary after the merge.

## Disagreements with the implementer
- The report marks the visited-path probe and the safety of the default paths as met. Both are correct for the CLI, but the suite itself is unsafe in the main checkout (finding 1).
- The rename and duplicate interpretation (finding 2) needs a decision from the lead architect.

## Recommendation
Correction task `P1-02-C1`, scoped to `tools/content/**`, `docs/content/resource-pipeline.md` §2 usage and `docs/reports/P1-02-C1-report.md`:
1. Fix finding 1 (required before the merge) and add the regression test.
2. Apply the architect's decision on finding 2.
3. Document lock recovery and the expected duration (findings 3 and 4).

Re-verification can be light: run the suite and the synthetic `platform` reproduction.
