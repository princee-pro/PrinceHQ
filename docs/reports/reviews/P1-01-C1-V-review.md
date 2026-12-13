# P1-01-C1-V review

| Field | Value |
| --- | --- |
| Verifier | Codex |
| Date | 2026-12-11 |
| Reviewed range | `1fefbb1bc7726cef9fff93862e79ac489d5f95dc..0b6798b0232c3d3c29e246e4ef096b82fb0c64c0` |
| Branch | `task/P1-01-app-foundation` |
| Verdict | Changes required |

## Method

The worktree was `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01`. I pinned the tip before running the gates and inspected the C1 correction task, ADR-0010 D2 and D4, ADR-0008 R3 and R10, and the installed Next.js 16.5.1 cache implementation. I used PowerShell, Node 24.24.0 and pnpm 12.29.0. Commands ran from the worktree root, in sequence, except the independent guard harness and source checks. Only Git Bash was used for `sh tools/guard/test-guard.sh`.

The runtime script launched `pnpm start` with a loopback-only port and measured from the launcher to the first full HTTP 200 on `/`. The three launchers ran one after another. I sampled the Node working set after 60 seconds of idle time per run. No Chrome windows were visible to the verifier shell at startup. The first sandboxed Payload CLI attempt stopped before the verifier script ran with `uv_os_get_passwd` returning `ENOMEM`. The verifier used the approved Windows host execution for the rerun. Next and Payload used their normal configuration loading. I did not open `.env.local`, the secrets folder, or either private resource folder.

## Acceptance criteria

| Check | Result | Evidence |
| --- | --- | --- |
| 1. Quality gates | Pass | `pnpm.cmd typecheck`, `lint`, `test` and `build` all exited 0. Vitest passed 97 tests across seven files. Lint reported four generated-migration warnings and zero errors. |
| 2. Public cache headers | Pass | HTTP 200 on `/`, `/record` and `/work/example-c1-v-c16414d4d7eb3e2e` returned `s-maxage=60, stale-while-revalidate=240`. `next.config.ts` registers `cacheHandler` and sets `expireTime: 300`. Each of the three route modules exports `revalidate = 60`. The prerender manifest confirmed 60 and 300 for the prerendered pages. |
| 3b. Withdrawal with hook disabled | Pass | The synthetic project was still shown at 60 seconds, first returned HTTP 404 at 75 seconds, and stayed absent through 330 seconds. All 23 samples completed. One fixture deleted and zero remained. |
| 3c. Failed regeneration | Fail on the hard-ceiling guarantee | The retained-entry write is suppressed and an expired entry gets a blocking regeneration on a fresh cache lookup. The implementer recorded 500 responses starting at 314 seconds. A concurrent request can reuse an already-resolved stale response after expiry because Next.js keeps the pending batch through the end of regeneration. This finding is from code inspection. The serial failure injection was assessed from the supplied evidence. |
| 4. Cold starts | Within budget on the three independent runs | First HTTP 200 in 1.843 s, 2.121 s and 1.256 s. Median 1.843 s, compared with the implementer's five-run median of 1.5 s and the ADR-0010 D4 budget of 3 s. Idle working sets after 60 s were 122.4, 122.3 and 101.8 MiB. |
| 5. Merge and guard | Pass | Merge `5b2618e6d39b5110d8121200ddd77ca0aedbfa0b` includes pinned `main` at `93cf5d7181276e176613677089a9b9f8f83704eb`. Of 20 paths changed on `main` since the merge base, only `docs/status/project-status.md` differs in the merge tree. At the reviewed tip, the status diff against `main` replaces only the P1-01 row. The Git Bash harness reported 21 cases, 20 passed, zero failed, one skipped. Windows rejected the B16 newline path. ADR-0010 D8 assigns it to P0-07. |
| 6. Disputed report claims | Partial | C1.6 matches the public-data code on `assertPublic` and depth. Its unqualified origin ceiling is too broad given the concurrency finding. |
| 7. Scope | Pass | All 10 correction paths lie within the allowed scope. `git diff --check 5b2618e..0b6798b` passed. The full-range diff has one pre-existing trailing-whitespace line from the merge in `docs/tasks/P1-01-V-verify-P1-01.md:36`. ADR-0010 D1 waives that line. |

## Findings

1. **Blocker. A concurrent cache request can outlive the 300-second origin ceiling.** In installed Next.js, `dist/server/route-modules/route-module.js:749` retains a `ResponseCache` per route module. `dist/server/response-cache/index.js:82` and `:170` group normal requests for the same route key. At `:218`, the original request resolves the batch to the stale entry before awaiting regeneration at `:236`. `dist/lib/batcher.js:42` returns that same promise to later requests and `:58` removes it only after the regeneration finishes. A request that joins after expiry can receive the earlier stale value without reaching the expiry check in `dist/server/lib/incremental-cache/index.js:461`. The app's `apps/web/cache-handler.mjs:34` drops the subsequent retained-entry write. The batch has already returned the stale value by then. The three handler unit tests exercise retained-entry writes and source compatibility. The implementer's sequential results are consistent with those paths. Enforce expiry at the point each response is accepted and verify overlapping requests across the boundary.
2. **The hook-disabled withdrawal met the deadline.** The project first returned HTTP 404 at 75 seconds and remained absent through the 330-second sample. All three live cache headers totalled 300 seconds. None carried an `Age` header, so a downstream cache could start a new 300-second window on already-aged HTML.
3. **The three cold starts met the 3-second threshold.** The independent median was 1.843 s, compared with the report's 1.5 s over five starts. All three idle working sets were below ADR-0008 R10's 350 MB budget. No startup in the verifier's run began with expired home HTML. The implementer's 4.7-second expired-cache run remains the evidence for that scenario.
4. **The quality gates and merge hold.** The four gate commands succeeded. The merge preserved `main`'s status content with the P1-01 row advanced. Git Bash had zero guard failures and the expected Windows skip. The C1-only diff fits the task scope.
5. **The `assertPublic` and depth correction matches the code.** Three collection readers use depth 1 and `assertPublic`. `listProjectSlugs` uses depth 0 and `assertPublic`. `getProfile` and `getSiteSettings` use depth 0 and `isEligible`. The reads use anonymous access and explicit selects, and populated relations use eligibility filtering.

## Runtime evidence

The cached project was public before withdrawal. I used Payload's Local API with `context: { disableRevalidate: true }` on the update and confirmed that an anonymous Local API read could no longer find it. The write and eligibility check took 2.194 seconds. Time zero follows that check. The HTTP sample intervals reflect a monotonic clock. After the run I deleted the fixture through the Local API, confirmed zero matching records, stopped the launcher tree and removed the fixture's generated route-cache files.

| Seconds | HTTP | Next.js cache | Project shown |
| ---: | ---: | --- | --- |
| 0.009 | 200 | HIT | Yes |
| 15.010 | 200 | HIT | Yes |
| 30.011 | 200 | HIT | Yes |
| 45.011 | 200 | HIT | Yes |
| 60.009 | 200 | STALE | Yes |
| 75.009 | 404 | HIT | No |
| 90.009 | 404 | HIT | No |
| 105.009 | 404 | HIT | No |
| 120.007 | 404 | HIT | No |
| 135.009 | 404 | STALE | No |
| 150.003 | 404 | HIT | No |
| 165.010 | 404 | HIT | No |
| 180.010 | 404 | HIT | No |
| 195.007 | 404 | HIT | No |
| 210.009 | 404 | STALE | No |
| 225.009 | 404 | HIT | No |
| 240.007 | 404 | HIT | No |
| 255.013 | 404 | HIT | No |
| 270.010 | 404 | HIT | No |
| 285.017 | 404 | STALE | No |
| 300.008 | 404 | HIT | No |
| 315.024 | 404 | HIT | No |
| 330.011 | 404 | HIT | No |

## Claims and scope of evidence

- The case 3c serial failure timeline came from the implementer's evidence and was judged against installed code. The verifier did not inject a database outage or run the overlap case against the dev database.
- The handoff asked for three independent cold starts. ADR-0010 D4 sets the acceptance measure on five cold starts, with all five reported. The independent result is a three-run comparison with that benchmark.
- Downstream cache behavior is Unverified. No CDN was part of this local task.
- No new dependencies or users were created. The correction commit changed no guard or decision file. Tracked names contained no unexpected `.env` or private-directory entries.

## Recommendation

Keep the reviewed tip out of integration until a correction covers the in-flight response case and the origin ceiling is independently verified across overlapping requests.
