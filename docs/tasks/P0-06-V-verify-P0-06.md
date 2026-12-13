# P0-06-V: Independent verification of P0-06 (guard and documentation corrections)

| Field | Value |
| --- | --- |
| Verifier | Claude Code (the implementer was Codex) |
| Commit under review | The tip of `task/P0-06-review-corrections`. Record the full SHA. |
| Runs from | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-06`. Read-only, except the guard test root under that worktree's `.scratch\`. |
| Runs after | P1-02-V (same terminal) **and** Codex's P0-06 report is committed. Light. |
| Writes | `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\P0-06-V-review.md` |
| Expected duration | 20 to 30 minutes |

Read `AGENTS.md`, ADR-0009, `docs/tasks/P0-06-review-corrections.md` and `docs/reports/P0-06-report.md`. Do not trust the report.

## What to verify
1. **ADR-0009 is verbatim.** Compare it with `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-3\ADR-0009-wave-2-review-corrections.md`. The same applies to the five task files copied in step 1.
2. **Guard.**
   - Run the harness in Git Bash, from the worktree: `sh tools/guard/test-guard.sh`. All cases must pass; B16 may be SKIP with a reason.
   - Read the hook. Judge whether its NUL and newline handling is actually correct, not just whether the tests pass.
   - Add **two cases of your own** and run them the same way (a fresh repository, `-f`, assert the diagnostic). Suggestions:
     - an accented name inside a private folder, such as `content-workbench/Été/x.md`;
     - an approved asset folder with an accented name, which must still pass.
3. **Mode.** `git ls-files -s .githooks/pre-commit tools/guard/test-guard.sh` must show `100755`.
4. **Documentation.**
   - Check each row of step 3 against ADR-0009.
   - `git grep -n "until the RAM upgrade"` and `git grep -n FIXL` may hit only the places ADR-0009 C6 allows.
5. **Scope.**
   - `git diff f6053ea..task/P0-06-review-corrections --stat` must match steps 1 to 4 of the task.
   - The P1-01 row in `project-status.md` must be untouched.
   - `git diff --check` must be clean.

## Verdict
**Verified**, **Verified with notes** or **Changes required**, with evidence. Print the verdict and the top five findings in the terminal.
