# P1-01-V independent verification

**Changes required**

| Item | Result |
| --- | --- |
| Branch | `task/P1-01-app-foundation` |
| Reviewed tip | `1fefbb1bc7726cef9fff93862e79ac489d5f95dc` |
| Pinned base | `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43` |
| Working directory | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01` |
| Date | 2026-12-11 |

## Findings

1. **Required correction — public withdrawals lack the ADR-0008 R3 hard ceiling.** The build’s prerender manifest gives `/`, `/record` and both prebuilt project pages `initialRevalidateSeconds: 300` and `initialExpireSeconds: 31536000`. The live cached `/` response sent `Cache-Control: s-maxage=300, stale-while-revalidate=31535700`. The installed Next.js response-cache code can return stale HTML while revalidating and retain the previous cache entry when revalidation fails. This contradicts the hard-ceiling claim in `apps/web/src/hooks/revalidate.ts:7` and the implementer’s summary. The existing integration suite checks the revalidation hook calls and simulated write-time failure handling. End-to-end withdrawal timing was Unverified. Bind stale serving at the origin and any downstream cache to the R3 ceiling, then verify normal withdrawal and failed regeneration with synthetic data before marking the criterion Verified.
2. **Startup budget missed on the independent run.** First HTTP 200 on `/` took 3.331 seconds from the `pnpm start` launcher, against the R10 limit of 3 seconds. The report’s final-build starts were 2.1 and 1.6 seconds. Idle WorkingSet64 after 60 seconds was 96 MiB (111 MiB maximum over 22 samples, one Node process), versus a 350 MiB ceiling and 92 MiB reported. Record the startup miss and measure several fresh starts under controlled laptop conditions before claiming R10 is met consistently.
3. **Host isolation and strict public CSP confirmed.** With `Host: public.example`, `/admin` and `/api/users` both returned 404. `/admin` with `Host: localhost:3000` returned 200. `/`, `/record` and the synthetic project route returned 200. The served `script-src 'self'` has no `'unsafe-inline'`, hashes or nonce. It blocks the nine inline scripts present on the homepage, including the framework bootstrap. The report documents this limitation and proposes the hash fallback allowed by R7. Browser hydration and the proposed fallback were Unverified in this run.
4. **Local gates and the public-data boundary checked independently.** Typecheck, lint, all 94 existing tests and the production build passed. Lint emitted four warnings in the generated migration. A direct Payload import in the scratch frontend caused the intended test to fail, and all 16 import-ban cases passed after restoration. A separate isolated-schema integration test confirmed that a published profile remained the public result after a draft edit and that internal fields stayed outside the public projection. All application reads in the public-data module use anonymous access, explicit selects and depth 0 or 1. Collection documents use `assertPublic` and relationships use eligibility-based filtering. Globals use the shared `isEligible` check and return `null` if unpublished. The implementer’s claim that all reads call `assertPublic` and use depth 1 should reflect the implementation.
5. **Lockfile, Git hygiene and scope checked.** The lockfile resolves Next.js 16.5.1 and Payload 3.95.0, including all seven `@payloadcms/*` packages at 3.95.0. The tracked inventory contains only the allowed `.env.example` and no media. A redacted pattern scan matched no credential-shaped text in the six P1-01 commit patches or twelve reachable commit patches. The independent env check printed only presence indicators and endpoint IDs. All 66 changed paths fit the authorized scope, including the P1-01 status row and the `.gitignore` addition.

## Execution evidence

PowerShell ran from the P1-01 worktree root. The gates, runtime and mutations ran sequentially using the pinned source snapshot under `.scratch/P1-01-V-1fefbb1/runtime`. PNPM used the installed lockfile dependencies. The verification snapshot disabled PNPM’s pre-script installation and pointed the existing integration setup at the worktree’s env-loading location. Normal build configuration and application code were preserved. Commands loaded the existing env file without reporting its values. Test schemas were isolated and cleaned up by the test helpers. Runtime checks used loopback and only read operations against the development data.

| Command or check | Observed result |
| --- | --- |
| `pnpm.cmd typecheck` | Exit 0. Route types generated and TypeScript completed. |
| `pnpm.cmd lint` | Exit 0. 0 errors, 4 generated-migration warnings. |
| `pnpm.cmd test` | Exit 0. 6 test files, 94 passed, 172.02 seconds. The lifecycle suite logged its deliberate revalidation failure. |
| `pnpm.cmd build` | Exit 0 in 43.30 seconds. Free memory 1,855 MiB initially and 640 MiB minimum. The reference build was rerun after a scratch dependency-link failure and a later low-memory interruption. Build peak Node working set and the dev-server budget were Unverified because this review remeasured production startup only. |
| Import-ban mutation and restoration | `pnpm.cmd --filter web test:unit tests/unit/import-ban.test.ts` exited 1 with the expected `fonts.ts` diagnostic and 15 other passing cases. The restored run exited 0 with 16 passing cases. |
| Independent integration | `pnpm.cmd --filter web test:int tests/integration/verify-projection.int.test.ts` exited 0. One test passed in 61.33 seconds. The case used a synthetic profile, internal fields and an editorial draft in its own test schema, and checked exact equality with the published projection before and after the draft edit. |
| `pnpm.cmd start --hostname 127.0.0.1` and `curl.exe` | Public host `/admin` 404 and `/api/users` 404. Local admin host `/admin` 200. Public `/`, `/record` and `/work/demo-public-flagship` 200. The owned server process tree was stopped after the checks. |
| Home CSP | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`. Next cache status `HIT`. Nine inline scripts and eight external scripts. |
| `pnpm.cmd check-env` | Exit 0. Pooled and direct endpoint IDs were identical and matched the approved development endpoint. Output showed only presence and endpoint IDs. |
| `git log -p`, tracked file inventory, and base-to-tip diff | Zero credential-pattern hits, only `apps/web/.env.example` in the tracked env inventory, no tracked media, and all changed paths within scope. The pattern scan covered standard provider tokens, private-key headers, credential URLs and literal secret assignments. |

The raw gate logs, independent test log, and build and start summaries are under `.scratch/P1-01-V-1fefbb1/` in the worktree.

## Correction scope

Limit changes to the public HTML cache policy, its withdrawal verification and the associated claims in the task report. Preserve the strict CSP and follow the separate R7 decision path for hashes. Repeat startup measurements and report all runs. An initial migration on an empty database, browser hydration, and production deployment behavior remain Unverified.

The same full SHA was confirmed as both HEAD and the branch tip at the end of the review. The tracked worktree was clean. A hash check confirmed the scratch import probe was reverted, and `netstat.exe` showed no listener on port 3000.
