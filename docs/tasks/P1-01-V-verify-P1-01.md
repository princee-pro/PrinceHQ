# P1-01-V: Independent verification of P1-01 (application foundation)

| Field | Value |
| --- | --- |
| Verifier | Codex. Start it with `codex --sandbox workspace-write --ask-for-approval on-request` (ADR-0009 C9). |
| Commit under review | The tip of `task/P1-01-app-foundation`. Record the full SHA. If it moves during the review, review the difference too. |
| Runs from | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01` |
| Writes | Temporary files under the worktree's `.scratch\` only. The review goes to `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\P1-01-V-review.md`. If your sandbox refuses that path, ask the owner to approve that single write. |
| Heavy | **Yes.** You run tests and a build. Claude Code may run light verifications alongside, nothing heavy (ADR-0008 R12). |
| Runs after | Claude Code's P1-01 report is committed. |
| Expected duration | 40 to 70 minutes. The laptop must stay awake and online. |

Read:
- `AGENTS.md`
- ADR-0008 and ADR-0009 (`platform\.scratch\handoff\wave-2\` and `wave-3\`)
- `docs/tasks/P1-01-app-foundation.md`
- `platform\.scratch\handoff\wave-3\P1-01-run-notes.md`
- `docs/reports/P1-01-report.md`

Do not trust the report.

## Rules
- **Never** open, print or copy `apps/web/.env.local` or anything under `C:\Users\princ\source\repos\PrinceHQ\secrets`. Commands may load the file; you may not read it.
- No new dependencies. Use what is in the lockfile (`pnpm install --frozen-lockfile` if `node_modules` is missing).
- Do not create real users. Do not change the demo data in the `public` schema. Integration tests use their own isolated schema.

## What to verify
1. **Gates.** PowerShell: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. Record the outputs. Check that the versions in the lockfile match the report: Next.js at least 16.2, Payload at least 3.73 and **not** 4.x, and all `@payloadcms/*` packages on the same version.
2. **Privacy boundary (ADR-0008 R2), by reading the code:**
   - every function in `src/server/public-data/` passes `overrideAccess: false`, an explicit `select`, limited depth and `assertPublic`;
   - the import-ban test really fails when you add a `payload` import under `(frontend)`. Try it in a scratch copy, then revert;
   - private fields have field-level access.
3. **Your own leak test.** Add one integration case of your own, in the isolated schema, that tries to reach private data another way. Examples:
   - a public project whose cover media belongs to a private record;
   - a course that is public under a private program.

   Do not commit it. Report the result.
4. **Host boundary.**
   - Run `pnpm start`.
   - PowerShell: `curl.exe -s -o NUL -w "%{http_code}" -H "Host: public.example" http://localhost:3000/admin`, and the same for `/api/users`. Both must return 404.
   - With `Host: localhost:3000`, `/admin` must return 200 or a redirect.
   - Stop the server afterwards.
5. **CSP.** Fetch `/` and record the `Content-Security-Policy` header. Judge the claim in the report: does it contain `'unsafe-inline'` for scripts?
6. **Measurements.** Re-measure the `next start` idle working set and the time to first 200. Compare with the report and the ADR-0008 R10 budgets.
7. **Secrets hygiene.**
   - `git ls-files` contains no `.env*` except `.env.example`, and no media files.
   - `git log -p` on the branch contains no credential-shaped strings.
   - The check-env output in the report shows endpoint IDs only.
8. **Scope.** `git diff f6053ea..HEAD --stat` must stay within the task's write scope.

## Verdict
**Verified**, **Verified with notes** or **Changes required**, with evidence and a proposed correction scope. Print the verdict and the top five findings in the terminal.
