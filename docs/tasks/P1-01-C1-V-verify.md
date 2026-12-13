# P1-01-C1-V: Verify the P1-01 corrections

| Field | Value |
| --- | --- |
| Verifier | Codex: `codex --sandbox workspace-write --ask-for-approval on-request` |
| Under review | The tip of `task/P1-01-app-foundation` after the C1 report. Record the full SHA. Review `1fefbb1..tip`; the merge of `main` is part of it. |
| Runs from | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01`. Temporary files only under `.scratch\`. |
| Writes | `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\P1-01-C1-V-review.md` (ask the owner to approve that one write if your sandbox refuses) |
| Heavy | **Yes.** Runs only after Claude Code has finished P1-01-C1. 40 to 70 minutes. The laptop must stay awake and online. |

## Rules
- Never open `apps/web/.env.local` or the secrets folder.
- No new dependencies.
- Synthetic data only, cleaned up afterwards.
- Do not create users.

## Verify
1. **Gates.** `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` pass.
2. **Headers.** The `Cache-Control` on `/`, `/record` and `/work/<slug>` keeps `s-maxage` plus `stale-while-revalidate` at or below 300. Read the configuration that enforces it.
3. **Withdrawal timeline.** Repeat case 3b from the task yourself (revalidation hook disabled), with a synthetic project. Sample every 15 seconds for up to 330 seconds. The project must be gone at or before 300 seconds. Judge case 3c from the code and the implementer's evidence.
4. **Startup.** Run 3 cold starts of your own. Compare the median with the report and with ADR-0010 D4.
5. **Merge.** The merge of `main` keeps `main`'s project-status rows and the P1-01 row. **(Git Bash)** `sh tools/guard/test-guard.sh` shows 0 failed.
6. **Disputed claims corrected.** The report's claims about `assertPublic`, depth and the ceiling now match the code.
7. **Scope.** Changes stay within P1-01's write scope plus the merge.

## Verdict
**Verified**, **Verified with notes** or **Changes required**, with evidence. Print the verdict and the top five findings.
