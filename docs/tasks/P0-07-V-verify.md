# P0-07-V: Verify the guard follow-ups

| Field | Value |
| --- | --- |
| Verifier | Claude Code |
| Under review | The tip of `task/P0-07-guard-followups`. Record the full SHA and `main`'s SHA at the branch point. |
| Runs from | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P0-07`. Read-only, except `.scratch\`. |
| Writes | `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\P0-07-V-review.md` |
| Light | Yes. 20 to 30 minutes. |

## Verify
1. **Verbatim copies.** ADR-0010 and the six task files must match `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-4\` byte for byte.
2. **Harness (Git Bash).** `sh tools/guard/test-guard.sh` reports 0 failed and 0 skipped. B17 committed under the old hook and is blocked under the new one. Replay the old hook yourself.
3. **Your own cases.** Re-run your P6 probe (a symlink entry changed into a file holding a secret-shaped line) and one new case of your own.
4. **Modes.** `100755` for the hook and the harness.
5. **Documentation.** Each item of step 3 is done. The P1-01 and P1-02 rows are untouched. `git diff --check main..HEAD` is clean.
6. **Owner data correction (ADR-0010 D10).**
   - The five replaced lines match the task text exactly.
   - `git grep -n -i -f C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-4\terms.txt` on the branch returns nothing.
   - `terms.txt` is not tracked.
   - Report counts only, never matched text.
7. **Scope.** Matches the task's write scope.

## Verdict
**Verified**, **Verified with notes** or **Changes required**, with evidence. Print the verdict and the top five findings.
