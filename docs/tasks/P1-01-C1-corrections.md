# P1-01-C1: P1-01 corrections (cache ceiling, startup measurement, catch-up with main)

| Field | Value |
| --- | --- |
| Implementer | Claude Code (the P1-01 implementer) |
| Verifier | Codex (P1-01-C1-V) |
| Branch / worktree | `task/P1-01-app-foundation` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01`, continued from `1fefbb1bc7726cef9fff93862e79ac489d5f95dc` |
| Heavy | **Yes.** Tests and builds. You are the only heavy agent (ADR-0008 R12). |
| Expected duration | 60 to 90 minutes. Includes several real-time waits of about 5 minutes. The laptop must stay awake and online. |
| Authority | ADR-0010, in `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\handoff\wave-4\`. Also read the P1-01-V review in `platform\.scratch\reports\P1-01-V-review.md`. |

Commands run in PowerShell from the worktree root unless marked **(Git Bash)**.

## Steps

### 1. Catch up with `main`
The owner has merged P0-01, P0-04 and P0-06 into `main`.
- Check `git status --short`: it must be empty.
- Run `git merge main`. Use a merge, not a rebase.
- Resolve conflicts, most likely in `docs/status/project-status.md`. **Keep both sides:** `main`'s rows and decisions, and your own P1-01 row.
- **(Git Bash)** `sh tools/guard/test-guard.sh` must now report the 21-case harness from `main`, with 0 failed.
- Commit the merge.

### 2. Cache ceiling (ADR-0010 D2)
- Public routes revalidate at 60 seconds. HTML may never be older than 300 seconds: set `expireTime`, or use the cache-life mechanism with `expire` at most 300.
- Check that the served `Cache-Control` header for `/`, `/record` and `/work/<slug>` makes `s-maxage` plus `stale-while-revalidate` total at most 300.
- A failed regeneration after expiry must fail closed (error response), never serve the old HTML.
- Fix the hard-ceiling comment at `apps/web/src/hooks/revalidate.ts:7` so that it is true.

### 3. Prove it with synthetic data
Use the dev database. Create synthetic records, labelled "Example", through the seed or a scratch script, and delete them afterwards.

| Case | Steps | Pass condition |
| --- | --- | --- |
| a. Normal withdrawal | Production build, `pnpm start`. Load a public example project page. Unpublish it in the database through the Local API, so the hook fires. | The page returns 404 or no longer shows the project within 60 seconds. Record the seconds. |
| b. Hook failure | Disable the revalidation hook for this run only (for example with an environment flag that exists only in your scratch copy, not committed). Then unpublish. | Within 300 seconds of the unpublish, the page never shows the project again. Sample every 15 seconds and record the timeline. |
| c. Regeneration failure | After the page has expired, make regeneration fail. For example, start the server with an unreachable database URL in a scratch environment, **never** by editing the secrets file. | The response is an error and never the stale page. If you cannot simulate this safely, say so and explain how the code guarantees it. |

Put the timelines in the report.

### 4. Startup measurement (ADR-0010 D4)
- Run 5 cold starts of `pnpm start`, with only this agent heavy and at most one Chrome window open.
- Record each time to the first 200 on `/`, and the median.
- Record the idle working set after 60 seconds for each run.

### 5. Gates, report and stop
- `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` must all pass.
- Append a "C1 corrections" section to `docs/reports/P1-01-report.md`. Correct the claims P1-01-V disputed:
  - `assertPublic` and depth, as P1-01-V describes them;
  - the 300-second ceiling.
- Commit. Print a five-line summary that includes the final SHA.

## Write scope
The P1-01 write scope, plus the merge resolution in step 1. Do not edit `.githooks/`, `tools/`, `docs/decisions/` or `AGENTS.md`.

## Stop conditions
Stop and report if:
- the merge needs changes beyond resolving `project-status.md` and other text conflicts;
- the ceiling cannot be enforced in Next.js 16.5 without dynamic rendering (report the options);
- free memory falls below 0.5 GB twice during a build.
