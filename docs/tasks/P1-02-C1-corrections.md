# P1-02-C1: Content inventory corrections

| Field | Value |
| --- | --- |
| Implementer | Codex (the P1-02 implementer) |
| Verifier | Claude Code (P1-02-C1-V) |
| Branch / worktree | `task/P1-02-content-inventory` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-02`, continued from `576ee11d56db2efb708bbea0588a4435f2618715` |
| Codex mode | `codex --sandbox workspace-write --ask-for-approval on-request`. Ask the owner to approve only `git add`, `git commit` and `git merge main`. |
| Heavy | No. Node standard library only. |
| Expected duration | 40 to 60 minutes |
| Authority | ADR-0010 D5 to D7, in `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-4\`. Also read the review in `platform\.scratch\reports\P1-02-V-review.md`. |

Commands run in PowerShell from the worktree root.

## Steps
1. **Catch up.** `git status --short` must be empty. Then run `git merge main`, which brings in the task file, the guard and ADR-0008 and ADR-0009. Resolve any text conflict by keeping both sides.
2. **Finding 1, blocker (ADR-0010 D6).**
   - The test "requires both paths outside platform" must run a **copy** of the CLI in a synthetic folder **not** named `platform`.
   - Add a regression test that copies the CLI and its tests into a synthetic `…\platform\tools\content\` with sibling `owner-resources` and `content-workbench` folders. Run the suite there, and assert that the sibling folders' file list, sizes and modification times are unchanged.
3. **Finding 2 (ADR-0010 D5).**
   - Include missing rows in the hash lookup.
   - A new path whose hash matches a missing row gets `possibly renamed from R-xxxx`, with defaults unchanged.
   - A plain duplicate of a present row keeps `duplicate of R-xxxx`.
   - Add tests for both.
4. **Findings 3 and 4 (ADR-0010 D7).**
   - Lock error text names `resource-inventory.csv.lock` and says to delete it after making sure no other run is active. No full path.
   - Clean up stale `.inventory-*.tmp` files while holding the lock.
   - `fsync` the temporary file before the rename.
   - Launch PowerShell at most twice per scan, never listing under excluded folders. Measure the 40-folder dry run again and record before and after.
5. **Finding 5.** Tolerate trailing blank lines in the CSV. Use the laptop's local date. Add tests.
6. **Documentation.** In the usage section of `docs/content/resource-pipeline.md` §2, add:
   - the expected duration;
   - how to recover from a lock;
   - that the inventory never copies the owner's decisions to a renamed file.
7. **Tests.** `node --test tools/content/` must pass. Paste the output.
8. **Report.** Append a "C1 corrections" section to `docs/reports/P1-02-report.md`. Commit, then print a five-line summary with the final SHA.

## Privacy (unchanged)
Never run the tool, the tests, or any listing against the real `owner-resources`, `content-workbench` or `secrets`.

## Write scope
`tools/content/**`, `docs/content/resource-pipeline.md` §2, `docs/reports/P1-02-report.md`, and the merge resolution.
