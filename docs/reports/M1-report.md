# M1 report: dependency advisories and live visibility on Publish

| Field | Value |
| --- | --- |
| Agent (tool and model) | Codex (GPT-6) |
| Phase | T2, wave 10 |
| Date | 2026-12-18 (Africa/Kigali) |
| Starting state | `task/M1-maintenance`, `309c670cb1b1756b49445c448e767c3611f705b7`, clean worktree |
| Ending state | `task/M1-maintenance`, Part A `ab39a02` (`fix(M1): patch transitive advisories`). Part B `fix(M1): plain Publish keeps live visibility` includes this report. |
| Overall status | Implemented |

## Summary

- Payload remains at 3.95.0. The registry returned no newer patch in the 3.95 line.
- Three parent-scoped transitive overrides pin Happy DOM 21.0.4, DOMPurify 3.5.0 and esbuild 0.25.0. pnpm also resolves Vitest's Happy DOM peer to the patched copy.
- The install passes the existing supply-chain policies and the post-install audit reports no known vulnerabilities.
- Plain Publish reads the main collection record as the authenticated user and includes its live visibility in the publication update when already published. First publication retains the draft's visibility. Publish as public explicitly sets public.
- A failed live read or unusable live status/visibility returns `live-visibility-unavailable` for the item and allows the remaining selection to proceed.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| Prefer same-minor upstream patch | Met | `pnpm.cmd view payload@3.95 version --json` returned `"3.95.0"`. |
| Patch the five transitive advisories at cooled versions | Met | `pnpm-workspace.yaml`, regenerated lockfile, install and audit results below. |
| Typecheck, lint and unit tests | Met | Typecheck exit 0 for both parts. Lint exit 0 with 12 pre-existing migration warnings for both parts. Unit tests 155 passed, one skipped. |
| Rich text compatibility | Met for existing coverage | Exact requested search found no matches. Import test passed 7/7. Museum search integration passed 17/17. Direct HTML conversion is Unverified. |
| Migration creation | Met | Generated `20261218_124452_m1_check.ts` and `.json` with no schema changes, then removed both and restored the index. |
| Existing published private/public visibility preserved; first publication and explicit promotion | Met | Review integration passed 12/12, including both divergent visibility directions with anonymous REST responses (private 404, public 200) and the two first-publication modes. |
| Unreadable live version refused, batch continues | Met | Synthetic live-read failure integration case passed, including the fixed error code, live record unchanged, second draft published, and authenticated read options. |

## pnpm audit (before and after)

Before changing the workspace configuration, `pnpm.cmd audit` exited 1 and reported the five task advisories:

| Advisory | Severity | Installed | Patched resolution |
| --- | --- | --- | --- |
| GHSA-834v-8h66-3h79 | High | happy-dom 20.14.6 | 21.0.4 |
| GHSA-c8p4-j97h-3vg8 | High | happy-dom 20.14.6 | 21.0.4 |
| GHSA-hrxw-jjj6-2g2j | High | dompurify 3.4.17 | 3.5.0 |
| GHSA-qm7q-q8h9-jg8q | Moderate | dompurify 3.4.17 | 3.5.0 |
| GHSA-67mh-4wv8-2f99 | Moderate | esbuild 0.18.20 | 0.25.0 |

The audit identified Happy DOM through `@lexical/headless` and Vitest, DOMPurify through Monaco Editor, and esbuild through `drizzle-kit` and `@esbuild-kit/core-utils`. The registry release timestamps for the three selected versions were 2026-10-20T18:05:53.295Z, 2026-11-22T14:32:04.961Z and 2025-02-08T03:03:08.256Z respectively. The existing cooling policy and install-script allowlist were retained. pnpm confirmed `Lockfile passes supply-chain policies`.

After installation, `pnpm.cmd audit` exited 0 with `No known vulnerabilities found`. No advisory in the task remains open according to this audit. The lockfile has no remaining resolutions of the three vulnerable versions. Other esbuild consumers retain their existing patched versions.

## Commands executed

Run from `C:\Users\princ\source\repos\PrinceHQ\worktrees\M1` in PowerShell unless specified. The install and test runs were sequential. PowerShell's `.ps1` execution policy blocked the `pnpm` shim, so the equivalent `pnpm.cmd` executable was used.

| Command | Result |
| --- | --- |
| `git status --short --branch`, `git worktree list`, `git log -5 --oneline`, `git rev-parse HEAD` | Clean `task/M1-maintenance` at `309c670`; assigned worktree confirmed. Git warned that the global ignore file was inaccessible in the sandbox. |
| `pnpm --version`, `node --version` | PowerShell script disabled for pnpm; Node v24.24.0. pnpm.cmd reported v12.29.0 during install. |
| `pnpm.cmd audit` | Exit 1, five advisories as listed above. |
| `pnpm.cmd view payload@3.95 version --json` | `"3.95.0"`. |
| `pnpm.cmd view happy-dom@21.0.4 version --json`, `pnpm.cmd view dompurify@3.5.0 version --json`, `pnpm.cmd view esbuild@0.25.0 version --json` | `"21.0.4"`, `"3.5.0"`, `"0.25.0"`. |
| `pnpm.cmd view <package> time --json` (each of happy-dom, dompurify, esbuild), filtered to the selected version; `pnpm.cmd config get minimumReleaseAge` | Release timestamps above; config printed `undefined` (no explicit value). Workspace retains default policy. |
| `pnpm.cmd install` (sandboxed) | Exit 1, `ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK`, access denied to shared store lock. |
| `pnpm.cmd install` (approved execution outside sandbox) | Exit 0 in 2m 54.1s, 673 packages, 99% reused; `Lockfile passes supply-chain policies`; esbuild 0.25.0, 0.25.12 and 0.28.2 built. Deprecated-package notices for @esbuild-kit/core-utils, @esbuild-kit/esm-loader and eslint. |
| `pnpm.cmd audit` | Exit 0, `No known vulnerabilities found`. |
| `pnpm.cmd typecheck` | Exit 0, `Generating route types...` and `Types generated successfully`, TypeScript completed. |
| `pnpm.cmd lint` | Exit 0, `12 problems (0 errors, 12 warnings)`, unused payload/req arguments in the three pre-existing migration files. |
| `pnpm.cmd --filter web test:unit` | Exit 0, `13 passed (13)` files, `155 passed \| 1 skipped (156)`, 16.62s. |
| `rg -l "lexical\|richText\|convertLexical" apps/web/tests/integration` | Exit 1, no matches. Additional searches for body/root and search functions identified the import fixture with a Lexical paragraph and museum search via `richTextToPlain`. |
| `pnpm.cmd --filter web exec vitest run --project integration tests/integration/import.int.test.ts` | Exit 0, `1 passed (1)` file, `7 passed (7)`, 252.06s. |
| `pnpm.cmd --filter web exec vitest run --project integration tests/integration/museum.int.test.ts` | Exit 0, `1 passed (1)` file, `17 passed (17)`, 265.04s. |
| `pnpm.cmd --filter web payload migrate:create m1-check` (sandboxed) | Exit 1, `uv_os_get_passwd returned ENOMEM (not enough memory)` during tsx startup. |
| `pnpm.cmd --filter web payload migrate:create m1-check` (approved execution outside sandbox) | Exit 0. `No schema changes detected. Would you like to create a blank migration file?` Answered `y`. `Migration UP complete. Generating DOWN statements...`, `Migration DOWN statements generation complete.`, `Migration created at .../20261218_124452_m1_check.ts`, `Done.` |
| `Get-ChildItem -LiteralPath apps/web/src/migrations -Name`, `git diff -- apps/web/src/migrations/index.ts` | Confirmed generated `.ts` and `.json` and corresponding index entry. |
| `Remove-Item -LiteralPath` with the two explicit generated migration paths, followed by applying the inverse generated change to `index.ts`; `git diff --exit-code -- apps/web/src/migrations/index.ts`; `git status --short --branch` | Generated files removed, index diff empty, no migration artifacts remained. |
| `git add -- pnpm-workspace.yaml pnpm-lock.yaml` (sandboxed) | Access denied to the linked worktree index lock. |
| `git add -- pnpm-workspace.yaml pnpm-lock.yaml` (approved execution outside sandbox); `git diff --cached --stat`; `git diff --cached --check` | Exit 0, only two intended dependency files staged, no whitespace errors. |
| `git commit -m "fix(M1): patch transitive advisories"` (approved execution outside sandbox) | Exit 0, `[task/M1-maintenance ab39a02] fix(M1): patch transitive advisories`. |
| `pnpm.cmd typecheck` (after Part B changes) | Exit 0, route types generated, TypeScript completed. |
| `pnpm.cmd lint` (after Part B changes) | Exit 0, `12 problems (0 errors, 12 warnings)`, same migration warnings. |
| `pnpm.cmd --filter web exec vitest run --project integration tests/integration/review.int.test.ts` | Exit 0, `1 passed (1)` file, `12 passed (12)`, 271.33s. Payload logged `Not Found` for the anonymous private read. |

Read-only inspections used `Get-Content`, `rg`, `Get-ChildItem`, `git diff`, `git diff --check`, and `git config --get core.hooksPath` for the task, ADRs, templates, governance, source, test fixtures, lockfile, migration directory and installed Payload implementation. The hooks path was `.githooks`. Two incidental inspections had path errors (`apps/web/vitest.config.ts` is actually `.mts`, and a wildcard under `src/server` was not accepted by Windows rg). Both were resolved by reading the actual paths. CIM free-memory query was access denied. No private directories or environment file contents were inspected.

## Tests

| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Part A static checks | Yes | Typecheck and lint | 0 | |
| Part A units | Yes | 155 | 0 | 1 skipped by suite |
| Import integration | Yes | 7 | 0 | |
| Museum search integration | Yes | 17 | 0 | |
| Migration generation | Yes | Generated empty migration and removed artifacts | Initial sandbox startup error (retry succeeded) | |
| Review queue integration | Yes | 12 | 0 | |
| Build, servers and browser | No | | | Explicitly assigned to S1-C1 / wave 11. Unverified. |

## Files

- Created: `docs/reports/M1-report.md`.
- Modified: `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `apps/web/src/admin/review.ts`, `apps/web/tests/integration/review.int.test.ts`.
- Removed after smoke check: `apps/web/src/migrations/20261218_124452_m1_check.ts` and `.json`, with generated index entry reverted. Neither is tracked in the task commits.

## Decisions made without explicit instruction

- In addition to the exact rich-text search, run the importer and museum suites separately because the first imports structured rich text and the second walks rich text while building search documents. Neither is a direct HTML-to-Lexical conversion test.
- Strengthen the two existing first-publication tests with live-row assertions, and exercise both divergent visibility directions with an anonymous REST read. Inject a live-read failure to verify the fixed error code, authenticated read options and batch continuation.

## Security and privacy notes

- The four visibility-state cases exercise the R1 disclosure pathway and the existing tests exercise missing or invalid credentials, invalid item keys and mixed outcomes. The new live read and update use `overrideAccess: false` with the authenticated user.
- Live read errors are reduced to a fixed code. The new error path exposes no internal error detail.
- Integration tests use the task's assigned dev environment and the existing isolated test-schema harness. No migration is applied to dev. No build, server or browser is run.
- The test files completed their existing teardown hooks with no reported errors. All synthetic records and fixtures used the test harness.
- Independent verifier execution and acceptance remain pending for wave 11 (ADR-0012).

## Problems encountered

- The sandbox blocked the shared pnpm store lock, the tsx Windows user-info call during migration generation, and the linked worktree Git index lock. Approved outside-sandbox runs succeeded in each case.
- Integrations issued the existing pg connection-string SSL-mode deprecation warning and Payload's no-email-adapter warning. No migration ran and no credential value was printed.

## Known limitations and remaining work

- The live read and update are distinct Local API operations. Concurrent changes to live visibility between them remain Unverified. For example, a concurrent withdrawal between a public live read and the publication update could leave the read visibility stale. The prescribed fix explicitly carries the read visibility into the same publication update; the independent verifier should evaluate the concurrency boundary.
- The audit tests the registry's known advisories. Browser-based DOMPurify compatibility and the production build remain Unverified.
- The owner pushes both commits. The task prohibits GitHub access for Codex.

## What the verifier should check first

Run the review queue integration suite and confirm both divergent visibility cases, the anonymous private read, the two first-publication modes, and the unreadable-live batch outcome. Inspect the authenticated read and publication update, and evaluate concurrent publication or withdrawal separately. Run the build in the assigned wave.
