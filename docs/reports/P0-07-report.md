# P0-07 report: Guard follow-ups and ADR-0010

| Field | Value |
| --- | --- |
| Agent | OpenAI Codex (GPT-6) |
| Phase | T0, Readiness |
| Date | 2026-12-11 |
| Starting state | Clean `task/P0-07-guard-followups` at `93cf5d7181276e176613677089a9b9f8f83704eb`, also the branch-point SHA of `main`. |
| Decision-record commit | `2e973b5ff1b260e52b872f540e513d62be324222` |
| Ending state | `task/P0-07-guard-followups` implementation at `e204d0ca57904a8493f33dac27c212e38482036d`, followed by the commit containing this report. |
| Overall status | Implemented |

## Summary

Recorded the accepted ADR-0010 and six wave 4 task assignments verbatim and indexed the ADR in the documentation map.
Included staged type changes in the privacy guard's path and content scans.
Ran B16 on Windows and added B17 to cover a symlink index entry changing to a regular file.
Applied the documentation follow-ups and five owner-data replacements specified in the task.
Measured zero retired-term hits in the worktree, staged changes and committed implementation tree.
The updated harness passed all 22 cases. Independent verification is assigned to Claude Code under P0-07-V.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| Record ADR-0010 and the six task files verbatim | Met | All seven source hashes matched their staged blob IDs. The first commit also added ADR-0010 to `docs/README.md`. |
| Scan type changes and exercise B16 and B17 | Met | Both scans use `--diff-filter=ACMRT`. B16 was blocked with `path contains a control character` on Windows. B17 committed under the hook from `main` and was blocked with `staged lines contain a secret-shaped string or a credential URL` under the updated hook. |
| Pass the harness on the laptop | Met | `Total: 22 cases, 22 passed, 0 failed, 0 skipped` (exit 0) in Git Bash. |
| Apply the documentation follow-ups | Met | P1-01-V line 36 is empty. The C9 wording, D-01 resolution, guard result, six status rows and two ADR-0008 notes are present. The P1-01 and P1-02 status rows match `main`. |
| Apply the owner-data correction | Met | Five of five replacement lines match the handoff exactly. Retired-term hits at the committed implementation are 0. Tracked `terms.txt` files are 0. |
| Preserve script modes, whitespace and scope | Met | `git diff --check main..HEAD` exited 0 at the implementation commit. Both index entries are `100755`. The range lists the 16 implementation files specified by the handoff. |

## Commands executed

Commands ran sequentially where they depended on earlier output. The working directory was `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-07`. Commands ran in PowerShell unless marked Git Bash.

| Command or operation | Observed result |
| --- | --- |
| `git --no-optional-locks status --short --branch`, `git rev-parse --show-toplevel HEAD`, `git rev-parse main`, `git config --get core.hooksPath`, `git --version` | Correct worktree and clean task branch at the recorded base, `.githooks` active, Git `2.55.0.windows.3`. |
| `Get-Content` and `rg` against the named task, ADRs, review and repository instructions | Read the binding P0-07 inputs and confirmed the task and documentation paths. |
| `Copy-Item` and `Get-FileHash` on the seven handoff files | Seven copies matched their sources. All seven sources had zero lines with trailing whitespace. |
| `git add --` with the eight decision-record paths, then `git hash-object --no-filters` and `git rev-parse :<path>` | Stage succeeded and all seven handoff copies matched their staged blobs. `git diff --cached --check` exited 0. |
| `git commit -m 'docs: record ADR-0010 and wave 4 tasks (P0-07)'` | `2e973b5`, eight files changed. |
| Git Bash `sh -n .githooks/pre-commit` and `sh -n tools/guard/test-guard.sh` | Both syntax checks succeeded. |
| Git Bash `command -v gitleaks` | No executable on this session's PATH. |
| Git Bash `git show main:.githooks/pre-commit > .scratch/p0-07-evidence/main-pre-commit`, then `GUARD_HOOK=.scratch/p0-07-evidence/main-pre-commit sh tools/guard/test-guard.sh` | Exit 1, 21 passed, 1 failed, 0 skipped. B17 was the sole failure and reported `actual: committed`. |
| Git Bash `sh tools/guard/test-guard.sh` | Exit 0, 22 passed, 0 failed, 0 skipped. B16 and B17 both reported `PASS`. Both harness runs used `GUARD_TEST_DIR=.scratch/guard-test` and ran one after the other. |
| PowerShell exact-line and status-row comparisons | Five exact owner-data lines, two matching status rows and an empty P1-01-V line 36. |
| `git grep -n -i -f <external terms file>` in the worktree, with `--cached` for the staged tree, and with `HEAD` for the committed tree | 0 hits in each check. `git ls-files -- ':(glob)**/terms.txt'` returned 0 paths. |
| `git diff --numstat`, `git diff --check`, `git diff --cached --check`, and path-scoped `git add --` for the eight implementation files | Working and staged whitespace checks exited 0. The owner-data files show one and four line replacements, respectively. The implementation index contained the eight intended files. |
| `git commit -m 'fix: scan staged type changes and apply guard follow-ups (P0-07)'` | `e204d0c`, eight files changed. |
| `git diff --check main..HEAD`, `git diff --name-only main..HEAD`, `git ls-files -s -- .githooks/pre-commit tools/guard/test-guard.sh` | Range check exited 0. The range listed 16 intended paths. Git reported mode `100755` for each script. |

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Synthetic guard harness with updated hook | Yes | 22 | 0 | 0 skipped |
| Synthetic guard harness with baseline hook | Yes | 21 | 1 (B17 committed, the expected reproduction) | 0 skipped |
| Shell syntax checks | Yes | 2 | 0 | |
| Optional gitleaks scan | Unverified | | | No `gitleaks` executable was available on this Git Bash session's PATH. |

## Files

- Created `docs/decisions/0010-wave-3-decisions.md`, the six wave 4 task files under `docs/tasks/`, and this report.
- Modified the hook, harness, documentation map, ADR-0008, agent collaboration instructions, project status, P1-01-V task, design-system approach and strategic assessment.
- Retained the synthetic harness transcripts and baseline hook copy under `.scratch/p0-07-evidence/` in this worktree.

## Decisions made without explicit instruction

- B17 sets `core.symlinks=true` in its throwaway repository and asserts that Git lists the staged entry as a type change. The fixture uses an index entry so filesystem symlink creation is unnecessary on Windows.
- The harness used its documented `GUARD_TEST_DIR` override with the relative spelling `.scratch/guard-test`.

## Security and privacy notes

- The replay used the baseline hook only in synthetic repositories. The task commits used the configured repository hook.
- The owner-data scan reported counts only. The terms file stayed outside Git. The restricted workspace folders were untouched.

## Problems encountered

- PowerShell stripped nested quotes when passing a script to Git Bash with `-c`. Running a script file under `.scratch/` preserved the arguments.
- In the sandbox, `mkdir -p` failed on the default absolute scratch path with a permission error while traversing the user profile. The relative scratch override resolved the error.
- Git reported a permission warning for the user-level ignore file on some reads. PowerShell treated that stderr warning as terminating under `Stop`. Repeating the staged check with native exit-code handling produced exit 0.

## Known limitations and remaining work

- The optional gitleaks path and behavior on other operating systems are Unverified. The Windows runs exercised the built-in checks.
- P0-07-V is pending. Its review targets the branch tip containing this report.

## What the verifier should check first

- Replay the two harness runs in order. Start with the baseline captured by `git show main:.githooks/pre-commit`, then run against the worktree hook. Check that B17 commits only under the baseline and that the updated run has 22 passes with zero skips.
- Follow `docs/tasks/P0-07-V-verify.md` for independent fixture coverage, modes, documentation, range checks and the count-only owner-data scan.
