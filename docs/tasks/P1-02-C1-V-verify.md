# P1-02-C1-V: Verify the P1-02 corrections

| Field | Value |
| --- | --- |
| Verifier | Claude Code |
| Under review | The tip of `task/P1-02-content-inventory`, after Codex's C1 report. Record the full SHA. Review `576ee11..tip`. |
| Runs from | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-02`. Read-only, except `.scratch\`. |
| Writes | `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\P1-02-C1-V-review.md` |
| Light | Yes. 20 to 30 minutes. |

## Verify
1. `node --test tools/content/` passes. Record the count and the time.
2. **Your original blocker reproduction.** Re-run your synthetic `…\hazard\platform` reproduction from P1-02-V: the sibling folders must stay untouched. Check that the new regression test would fail if the fix were reverted. Try it in a scratch copy.
3. **Rename and duplicate notes,** per ADR-0010 D5.
4. **Lock and recovery:**
   - kill before the rename, then confirm the error text and that recovery works;
   - stale `.tmp` files are cleaned up;
   - `fsync` is present.
5. **PowerShell launches.** At most two per scan. Re-time the 40-folder dry run. Under excluded folders: nothing listed (repeat your probe).
6. **Edge cases.** A trailing blank line is tolerated, and dates are local.
7. **Scope.** Only `tools/content/**`, `docs/content/resource-pipeline.md` §2, the report and the merge of `main`.
8. **Never** use the real `owner-resources`, `content-workbench` or `secrets`.

## Verdict
**Verified**, **Verified with notes** or **Changes required**, with evidence. Print the verdict and the top five findings.
