# P0-06-V review: Guard and documentation corrections (ADR-0009)

| Field | Value |
| --- | --- |
| Verifier (tool and model) | Claude Code (Claude Opus 5.5) |
| Date | 2026-12-11 |
| Commit reviewed (full SHA, ADR-0008 R5) | `52b33b52c25cf5a31187a25150dbe3e164a42d4f`, the tip of `task/P0-06-review-corrections` (report commit). Implementation commits: `271f033`, `fb654d3`, `689a9ae`. Base: `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43`. |
| Branch tip when the review ended, if different | Same tip. No difference to review. |
| Verdict | **Changes required**. One acceptance criterion fails (AC4, one line of trailing whitespace from a verbatim copy). The guard fix itself is verified correct. |

## Method

- All commands ran from `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-06` in Git Bash (GNU bash 5.3.15, Git 2.55.0.windows.3). I wrote nothing to tracked files and committed nothing. My test repositories and scripts are under the worktree's `.scratch\` (`.gitignore:64`): `.scratch\p006v\verifier-cases.sh` (my cases and probes), `.scratch\p006v\old-pre-commit` (`git show f6053ea:.githooks/pre-commit`), and the dash copies of the hook. I read nothing in `owner-resources`, `content-workbench` or `secrets`.
- Preconditions held. `platform\.scratch\reports\P1-02-V-review.md` exists, and the P0-06 report is committed (`52b33b5`).
- I read `AGENTS.md`, ADR-0009, the task file, the report, the whole new hook (`.githooks/pre-commit`, 116 lines), the harness and every documentation hunk in `git diff f6053ea..HEAD`.
- gitleaks is not on PATH in this shell (`command -v gitleaks` gives exit 1), so only the built-in layers ran. This matches ADR-0009 C11.

## Acceptance criteria, checked independently

| Criterion | Verdict | Your evidence |
| --- | --- | --- |
| AC1. B13, B14 and B15 blocked with the right diagnostics; B13 and B14 commit under the old hook; earlier cases pass; A5 commits | **Pass** (the report rated it Partial) | `sh tools/guard/test-guard.sh` → `Total: 21 cases, 20 passed, 0 failed, 1 skipped`, exit 0. B13 shows `document/media file outside approved asset folders: notes/Café.jpg`, B14 the same for `notes/résumé.pdf`, and B15 `cannot determine staged size: vendor/sub`. B16 is SKIP: `not creatable on this platform`. **Old-hook replay, which the report left Unverified:** `GUARD_HOOK=.scratch/p006v/old-pre-commit` → B13 `actual: committed`, B14 `actual: committed`, B15 `actual: committed`, total 17 passed and 3 failed. |
| AC2. Both files `100755` in Git | **Pass** | `git ls-files -s` → `100755 b8ec0db… .githooks/pre-commit` and `100755 3e5448e… tools/guard/test-guard.sh`. `git ls-tree HEAD` shows the same modes. |
| AC3. Only the files in steps 1 to 4 changed | **Pass**, with notes (finding 5) | `git diff f6053ea..task/P0-06-review-corrections --stat` lists 20 files: 6 verbatim copies and `docs/README.md` (step 1), the hook and the harness (step 2), the 10 files in the step 3 table, and the report (step 4). Nothing else changed. |
| AC4. `git diff --check f6053ea..HEAD` is clean | **Fail** | Exit 2: `docs/tasks/P1-01-V-verify-P1-01.md:36: trailing whitespace.` (a blank line with 3 spaces). The working tree check (`git diff --check`) is clean, with exit 0. |

### Handoff checklist

| # | Check | Result |
| --- | --- | --- |
| 1 | ADR-0009 and the five task files are verbatim | Pass. The SHA-256 of each of the 6 handoff sources equals both the blob at the tip and the blob at `271f033`. ADR-0009 is listed in `docs/README.md`. |
| 2a | Harness | Pass: 20 PASS and B16 SKIP (above). |
| 2b | Hook read for NUL and newline correctness | Correct. See "Hook assessment". |
| 2c | Two verifier cases | **V1** `content-workbench/Été/x.md` → blocked with `private path: content-workbench/Été/x.md` (PASS). **V2** `apps/web/public/Été/logo-Café.png` → committed (PASS). Under the old hook V1 was also blocked, but its diagnostic printed the escaped form `"content-workbench/\303\211t\303\251/x.md"`. |
| 3 | Mode | Pass (AC2). |
| 4 | Documentation rows and wording greps | Pass. See the table below. `git grep "until the RAM upgrade"` and `git grep FIXL` hit only ADR-0009 C6's own text, `docs/reports/*`, `docs/tasks/*`, `docs/vision/*` and the "formerly FIXL" note at `docs/content/resource-pipeline.md:45`, which is not a C6 living document. |
| 5 | Scope, P1-01 row, `git diff --check` | Diff stat matches steps 1 to 4. The P1-01 row is byte-identical to the base (`project-status.md:19` at the base, `:21` at the tip). Range `--check` fails (AC4). |

### Documentation rows against ADR-0009

| File | ADR-0009 | Result |
| --- | --- | --- |
| `architecture-overview.md` | C4, C5 | Pass. The public-data module is the only path for search, assistant retrieval and citations, and every index hit is re-checked. The media route is authoritative, and the "copied to the public prefix" sentence and the public-bucket box are removed. Derived views use the published-and-public projection. The v1 assistant is L0 and L1, with L2 and L3 behind both R8 controls, described in line with ADR-0008 R8. |
| `0005-assistant-architecture.md` | C4 note | Pass. The "Amended by ADR-0009 C4" note sits right under firm rule 1. |
| `content-model.md` | C4 | Pass. Both derived-view rows say "published and public projection". |
| `security-baseline.md` | C2, C3, C11 | Pass. Known limitation plus the structural boundary (no remote before G3, owner merges, private repository, protected `main`). Runbook and one rehearsed restore before G3. Optional gitleaks plus built-in patterns. |
| `roadmap.md` | C3 | Pass. G3 includes the runbook and the rehearsed restore. |
| `project-status.md` | C10, C11, 4 rows | Pass. A1 authority line, gitleaks status split by date, rows for P0-06, P0-06-V, P1-01-V and P1-02-V, whose "Runs after" texts match the task files. P1-01 row untouched. |
| `environment.md` | C11 | Pass. |
| `agent-collaboration.md` | C9 | Pass on content. See finding 5. |
| `0008-…md:94`, `P1-02-…md:27` | C7 | Pass. Each is a whitespace-only one-line change. |

## Hook assessment (NUL and newline handling)

- **Method is correct.** `git -c core.quotePath=false diff --cached --name-only -z --diff-filter=ACMR` writes raw paths with NUL terminators. Under `-z`, a newline byte cannot be a separator, so `wc -l` > 0 proves that some path contains a newline. The hook then blocks the whole commit before any `tr` conversion (lines 29–38). Only after that does `tr '\000' '\n'` give one path per line. `IFS= read -r` keeps spaces and backslashes. I confirmed with `od -c` that every record ends in NUL, including the last one, so the loop cannot drop the final path.
- **Per-path control check.** `LC_ALL=C grep` with `[[:cntrl:]]` and `\302[\200-\237]` (lines 45–51). `\302` is always a UTF-8 lead byte, so the second pattern matches only U+0080–U+009F and cannot hit an accented letter (V1, V2, A5, B13 and B14 all pass). The diagnostic does not echo a path that contains control bytes, so nothing is injected into the terminal.
- **Fail-closed paths.** If the diff fails → `cannot read staged paths`. An empty or non-numeric size → `cannot determine staged size: <path>`. Real paths are used in every check and every diagnostic. Extension and name matching use an ASCII-lowercased copy, and lookups use the original path.
- **Probes (exploratory, beyond the two required cases)**, each in a fresh repository with the shipped hook:

  | Probe | New hook | Old hook |
  | --- | --- | --- |
  | P1: newline path, staged with `core.protectNTFS=false` | blocked, `path contains a control character` | **committed** |
  | P2: carriage return in path | blocked, same diagnostic | **committed** |
  | P3: U+0085 in path (default config) | blocked, same diagnostic | **committed** |
  | P4: newline path under `content-workbench/` plus a clean file | blocked (whole commit) | blocked, with escaped name |
  | P5: `0:big.bin` (6 MiB) with decoy `big.bin` | not creatable: `Invalid path '0:big.bin'`, even with `protectNTFS=false` | same |
  | P6: symlink entry changed to a regular file holding an AWS-shaped line | **committed** | **committed** (pre-existing) |
  | P7: `Owner-Resources/Ça/x.md` | blocked, real name | blocked, escaped name |

- **POSIX `sh`.** `dash -n` passes. With a copy of the hook whose shebang is `#!/usr/bin/dash`, the harness gives 20 PASS and B16 SKIP, and V1, V2 and P1–P4 behave the same as under bash. An inserted probe line confirmed that Git ran that copy under dash (`hook-shell: not-bash`) and the shipped hook under bash 5.3.15.

## Findings

| # | Severity | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | blocker (acceptance) | AC4 fails. The P1-01-V task file carries three trailing spaces on its blank line 36. The task makes the copy verbatim (step 1) and also requires a clean range check (AC4), and both cannot hold. The implementer reported this openly (report AC4 "Not met"). It is a specification conflict, not a code defect. | `git diff --check f6053ea..HEAD` → exit 2, `docs/tasks/P1-01-V-verify-P1-01.md:36: trailing whitespace.` | The architect corrects the source handoff and authorizes a one-line whitespace removal in the tracked copy, as C7 did for ADR-0008:94 and P1-02:27. Then re-run the range check. Nothing else needs to change. |
| 2 | note | The guard fix is correct, and AC1 is met. My replay supplies the old-hook proof that the report left Unverified. The fix also closes control-character paths, which the old hook let through. | The AC1 row and the probe table. | None. |
| 3 | minor | B16 SKIP is avoidable. Git for Windows 2.55 creates a newline index path when `core.protectNTFS=false` is set in the throwaway repository, and the hook then blocks it with the correct diagnostic. The B16 assertion ("Unverified on this platform" in the report) is therefore verified by my P1. | P1 (above). | In `setup_B16`, run `git config core.protectNTFS false` before `update-index`, so that B16 runs as a real PASS on Windows. Keep the SKIP branch for platforms that still refuse. |
| 4 | minor (pre-existing, outside P0-06 scope) | Type changes skip the content checks. `--diff-filter=ACMR`, used both for the path list and for the secret scan, excludes `T`. A blob that replaces a symlink entry therefore skips the secret patterns and the size check. Path checks were applied when the symlink was first committed, so the privacy-path checks are not bypassed this way. | P6 commits under the old and the new hook. | Follow-up task: use `--diff-filter=ACMRT`, or exclude only deletions with `--diff-filter=d`, in both places, and add a harness case. |
| 5 | note | There are edits beyond the step 3 table, inside files the table allows. (a) `agent-collaboration.md` drops the explicit sentence "Never start either agent with full-access or skip-permissions flags." The bold "Never give an agent unrestricted mode" remains, so the rule still stands, but less explicitly. (b) In `project-status.md`, D-01 loses its "**Resolved**" marker, and the known-issue bullet about the non-ASCII gap is removed. Meanwhile the guard row still says "16 cases … 16 of 16 pass", which is now stale (21 cases). | `git show 689a9ae -- docs/governance docs/status/project-status.md` | Restore the full-access and skip-permissions sentence in the C9 bullet. At the next status update, mark D-01 Resolved and refresh the guard row. |

Other observations (not in the top five):
- The report says the range `--check` "exited 1". It actually exits 2 (Git sets bit 2 for check failures). The substance is correct.
- The stage-number ambiguity in `git cat-file -s ":$path"` (a path such as `0:x`) cannot be reached on Windows: Git refused the path even with `protectNTFS=false`. On other platforms, a lookup by the blob ID from `git ls-files -s -z` would remove it.
- ADR-0005 received an "Amended by ADR-0009" pointer. ADR-0008 R4 ("runbook … before G4") did not, because the task did not ask for one. This is for the architect to decide.

## Claims in the implementer's report that you could not confirm
- None were contradicted. The claims about the copies, the harness output, the modes, the diff stat, the P1-01 row and AC4 all reproduced. The report's two Unverified items, the old-hook replay and the B16 assertion, are now verified by this review.

## Security and privacy check
- [x] No private paths or secrets in the diff. The hook's eight patterns over the added lines of `git diff f6053ea..HEAD` gave 0 hits. No changed path matches `owner-resources`, `content-workbench`, `90-restricted`, `secrets/` or `.env`.
- [x] Write scope respected: the 20 files map to steps 1 to 4.
- [x] No controls weakened in the hook. Every earlier case still passes. The documentation note in finding 5a is a loss of explicitness, not of the rule.

## Disagreements with the implementer
- AC1: the report rated it Partial. On my evidence it is a Pass.
- None of substance otherwise. The handling of AC4 (preserve verbatim, disclose the conflict) was the right call under the task's rules.

## Recommendation
Correction task `P0-06-C1`, scoped to: remove the trailing whitespace at `docs/tasks/P1-01-V-verify-P1-01.md:36`, once the architect has corrected the source handoff and authorized the change, and confirm `git diff --check f6053ea..HEAD` exits 0. Optional in the same task: the B16 `protectNTFS` change (finding 3) and the agent-collaboration sentence (finding 5a). Finding 4 is a separate follow-up task. After C1, this branch can be marked Verified.
