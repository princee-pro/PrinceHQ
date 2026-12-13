# P1-01 report: Application foundation (Next.js and Payload on Neon, local)

| Field | Value |
| --- | --- |
| Agent (tool and model) | Claude Code, Claude Opus 5.5 (`claude-opus-5-5`) |
| Phase | P1, task P1-01 (stacked on P0-04) |
| Date | 2026-12-11 |
| Starting state | `task/P1-01-app-foundation` at `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43`, clean tree (run notes, item 1) |
| Ending state | `task/P1-01-app-foundation`: code and guide complete at `4e11015`. This report and the status row are in the next commit. Not pushed, not merged. |
| Overall status | Implemented |

## Summary
- **App:** one Next.js 16.5.1 app with Payload 3.95.0 in `apps/web`, on the Neon `dev` branch.
  - Route groups `(frontend)` and `(payload)`; GraphQL is disabled and has no route.
  - Database adapter `db-postgres`, with schema push in development only.
  - An initial migration made with `payload migrate:create`.
- **Content model v1:** 8 collections and 2 globals. Every content record has drafts, versions (20 at most), `visibility` (default private), `verification`, and internal fields that anonymous readers cannot see.
- **Public reads** go through `src/server/public-data` only. Every call uses `overrideAccess: false`, an explicit `select`, depth 1 and `assertPublic`. A unit test bans Payload imports under `(frontend)`. *(Inaccurate; corrected in "C1 corrections", claim 1.)*
- **Host boundary:** `src/proxy.ts` returns 404 for `/admin` and `/api` on any host other than an admin host.
- **Revalidation hooks** cover unpublishing, a public record turning private, and deletion.
- **Public pages:** `/`, `/record` and `/work/[slug]` are static (regenerated within 5 minutes), styled with the Strata tokens, and work without JavaScript. *(The 5-minute ceiling was not real; corrected in "C1 corrections", claim 2.)*
- **Seed:** `pnpm seed` writes synthetic data, is idempotent, and refuses production.
- **Gates:** typecheck, lint, 94 tests and the production build all pass, and the smoke test passes 33 of 33 checks.
- **CSP, public pages:** strict. With no `'unsafe-inline'`, the inline scripts that Next.js adds are blocked. Pages still work, but they do not hydrate. Per-response script hashes were shown to fix this, and are proposed for P1-04.
- **CSP, admin:** a per-request nonce policy, enforced and tested in a real browser.
- **Memory:** every R10 budget is met on the final code.
  - A first build run with Chrome open triggered the low-memory stop condition. The owner closed applications, and the runs after that stayed above the threshold.

## Acceptance criteria
| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 Gates pass, versions recorded | Met | Final runs from the repository root: `pnpm typecheck` exit 0 (16 s); `pnpm lint` exit 0, 0 errors and 4 warnings (generated migration); `pnpm test` exit 0, "Test Files 6 passed (6), Tests 94 passed (94)" (342 s); cold `pnpm build` exit 0 (42 s). Versions are listed under "Versions". |
| AC2 Integration cases 1 to 6 pass in an isolated schema, with fail-then-pass for access | Met | `tests/integration/access.int.test.ts` (cases 1 to 3, 9 tests) and `lifecycle.int.test.ts` (cases 4 to 6, 8 tests). Each file creates its own `test_<random>` schema with `pg` and drops it afterwards (`tests/integration/helpers.ts`). Fail-then-pass: with `readPublishedAndPublic` replaced by `() => true`, "Tests 7 failed \| 2 passed (9)"; with the rule restored, "Tests 9 passed (9)". |
| AC3 No Payload imports under `(frontend)`; private records and fields never reach public output | Met | `tests/unit/import-ban.test.ts` (it scans the real directory and also checks detector cases). Integration case 2 covers a private skill, a private cover, `sources`, `internalNotes`, an unpublished `credentialId`, a private program and a private course, through both REST and the public-data module. The smoke test's leak checks on rendered HTML also pass. |
| AC4 Host boundary returns 404 on a non-admin host | Met | `tests/unit/host-boundary.test.ts`. The smoke test checks `/admin`, `/admin/login`, `/api/users`, `/api/projects`, `/%61dmin`, `//admin`, `//api/users`, `/ADMIN`, `/%2Fapi/users` and `/api%2Fusers` with `Host: public.example`: all end at 404. The `//` forms reach it through Next's own 308 to the single-slash path. |
| AC5 Pages render seed data with Strata tokens and work without JavaScript | Met | All expected seed text appears in the raw server HTML outside `<script>` elements on all three pages, and links are plain `<a href>`. Headless Edge screenshots under the strict CSP, where scripts are blocked, show the tokens: ink background, Geist and Geist Mono, the Newsreader italic "Now" line, and the `#7b93ff` accent. The screenshots were kept outside the repository. |
| AC6 CSP result documented honestly | Met | See "CSP result" below. |
| AC7 Measurements recorded against R10 | Met | See "Measurements" below. |
| AC8 Secrets never displayed; no `.env*` except `.env.example`, no media in Git | Met | `git ls-files` filtered for `.env` and `media/` returns only `apps/web/.env.example`. The secrets file was never read or printed. The owner copied it, and `check-env` prints endpoint IDs only. |

## Versions
- **Runtime and tools:** Node 24.24.0 (the owner upgraded from 24.20.0 because Payload needs `^24.22.3`); pnpm 12.29.0.
- **Next.js and React:** `next` 16.5.1 and `react`/`react-dom` 19.3.1.
- **Payload:** `payload`, `@payloadcms/db-postgres`, `@payloadcms/next`, `@payloadcms/richtext-lexical` and `@payloadcms/ui`, all at 3.95.0. That is the same `@payloadcms` version throughout, at least 3.73, and not 4.x.
- **Other dependencies:** `graphql` 16.15.0, `sharp` 0.35.6, `geist` 1.9.2, `@fontsource/newsreader` 5.3.1 and `server-only` 0.0.1.
- **Development dependencies:** `typescript` 6.0.3, `eslint` 9.39.5, `eslint-config-next` 16.5.1, `eslint-plugin-jsx-a11y` 6.10.2, `vitest` 5.1.2, `vite` 8.4.2, `pg` and `@types/pg` 8.20.0, `@types/node` 24.19.5, `@types/react` 19.3.3 and `@types/react-dom` 19.3.0.

## CSP result (task K, ADR-0008 R7)

**Public pages: strict policy shipped, with a gap.**
- **Shipped policy** (`next.config.ts`): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`. There is no `'unsafe-inline'`. In development only, `'unsafe-eval'` is added.
- **What the built `/` contains:**
  - 8 external scripts from `/_next/static`. Next's `experimental.sri` added `integrity` to 6 of them, and `'self'` allows all 8.
  - 9 inline scripts: 8 React Server Components payload pushes and 1 Turbopack bootstrap. Their content depends on the page data.
  - No `<style>` tags and no `style=` attributes, so `style-src 'self'` holds.
- **What a browser does** (headless Edge 158 against `pnpm start`): it refuses all 9 inline scripts, with no uncaught errors. The full page renders and links work, but React never hydrates (no `next-route-announcer` in the DOM).
- **Why there is a gap:** hashes cannot go in Next's static `headers()`, because the inline scripts change whenever a page is regenerated. Nonces need dynamic rendering, which R7 rules out for public pages.
- **Fallback, shown working:** a throwaway local proxy (not committed) relayed the responses and added `'sha256-…'` for every inline script in each HTML response. The result on `/`, `/record` and `/work/demo-public-flagship` was 0 CSP violations, 0 errors, and hydration.
- **Proposal for P1-04:** compute the script hashes per response at the CDN or edge worker (for example with an HTML rewriter), cached together with the page.
- **Rejected alternatives:** `'unsafe-inline'`, which weakens the XSS control, and nonces, which R7 rules out for public pages.
- **ADR:** this proposal should become an ADR at P1-04.

**Admin: per-request nonce, enforced.**
- `src/proxy.ts` sends `script-src 'self' 'nonce-…' 'strict-dynamic'` (plus `'unsafe-eval'` in development only), `style-src 'self' 'unsafe-inline'`, `img-src 'self' blob: data:` and `font-src 'self' data:`, with `Cache-Control: no-store`.
- **Bug found and fixed:** Next.js copies the proxy's response headers onto the request it renders and reads the nonce from `content-security-policy` there. The first version sent a small enforced policy alongside a report-only nonce policy. The small policy replaced the nonce policy, so no script got a nonce: Edge reported 21 report-only violations.
- **After the fix:** every script carries the nonce. Edge shows 0 violations on `/admin`, `/admin/login` and `/admin/create-first-user`, in production and in dev, and the email and password form renders and hydrates.
- **What the admin needs beyond a strict policy:** inline styles (`'unsafe-inline'` in `style-src`), `blob:` and `data:` images, `data:` fonts, and `'unsafe-eval'` in development.

## Measurements (task M, ADR-0008 R10)
Method: `apps/web/scripts/measure.ps1`, run from the repository root in PowerShell 7. Every 2 seconds it records the summed `WorkingSet64` of the node processes in the launched command's own process tree, plus free physical memory.
- pnpm 12 is a native `pnpm.exe` and is not counted; the pnpm and cmd wrappers add about 70 MB.
- Codex's P0-06 session was the only other agent session, and it was light. The top 8 processes are recorded in the measurement logs. Chrome was open for build 1 and closed after that.

| Phase | Result | Budget | Verdict |
| --- | --- | --- | --- |
| `pnpm build`, cold, final code (`c8234ca`) | Peak 1,395 MB, 42 s. Free memory 2,540 MB before, 517 MB minimum, 2,087 MB after; no sample below 512 MB | 3.5 GB peak | Met |
| `pnpm build`, cold, before the CSP fix | Peak 1,449 MB, 49 s. Free memory minimum 1,291 MB | 3.5 GB | Met |
| `pnpm build` 1, cold, Chrome open | Peak 1,422 MB, 73 s. Free memory minimum **153 MB**, **6 samples below 512 MB** | 3.5 GB | Peak met; **stop condition hit** (see "Problems") |
| `pnpm build`, warm cache (2 runs) | Peaks 679 MB and 703 MB, 30 to 35 s | – | Not a cold measurement |
| `pnpm start`, final build | First 200 on `/` after 2.1 s and 1.6 s; idle after 60 s: 92 MB (maximum 105 MB) | 3 s, 350 MB | Met on these two runs; P1-01-V measured 3.3 s. Superseded by "C1 corrections", startup |
| `pnpm start`, earlier build | First 200 after **3.1 s**; idle 92 MB | 3 s, 350 MB | First response missed by 0.1 s once; later runs took 2.6 s, 2.1 s and 1.6 s |
| `pnpm dev` | First compile of `/` after 45.4 s, at 413 MB. With `/record`, `/work/<slug>` and `/admin` compiled: peak 1,095 MB. Steady after 60 s idle: 986 MB (10 node processes). Free memory minimum 1,562 MB | 1.5 GB | Met |

Free memory at the start of the task was 0.78 GB (step A1 asks for 1.5 GB). The owner chose to continue anyway.

## Commands executed
Unless stated otherwise, commands ran in PowerShell 7 from the worktree root (`C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01`). Outputs are shortened.

**Setup**
- `git rev-parse HEAD` → `f6053ea808fbbe6e7eac5f7fc1fa3af777769c43`. `git status --short` → empty.
- First `pnpm install` → exit 0 in 3 min 50 s, 673 packages. pnpm added 9 `minimumReleaseAgeExclude` entries on its own. I removed them, pinned Payload 3.95.0 and geist 1.9.2, and reinstalled: exit 0 in 34.6 s, "Lockfile passes supply-chain policies".
- `node scripts/check-env.mjs` (from `apps/web`) → "DATABASE_URL present endpoint ep-misty-violet-bgh03em4", "DATABASE_URL_UNPOOLED present endpoint ep-misty-violet-bgh03em4", "PAYLOAD_SECRET present", "same endpoint for both URLs: yes", exit 0. This is not the production endpoint.
- `pnpm generate:importmap` and `pnpm generate:types` (from `apps/web`) → exit 0, also re-run at the end.

**Integration tests** (from `apps/web`)
- `pnpm exec vitest run --project integration tests/integration/access.int.test.ts`, three runs:
  1. Failed: "invalid input value for enum … enum_projects_status: "concept"". This led to the enum-name fix.
  2. With the rule removed: "7 failed \| 2 passed (9)".
  3. With the rule restored: "9 passed (9)".
- `pnpm exec vitest run --project integration tests/integration/lifecycle.int.test.ts` → "Tests 8 passed (8)". The ERROR lines in its log come from the simulated revalidation failure case.

**Migration and seed**
- `pnpm exec payload migrate:create initial` (from `apps/web`) → "Migration created at …/src/migrations/20261211_125154_initial.ts".
- `pnpm seed`, 3 runs → exit 0 each time. Runs 2 and 3 printed the same totals: "organizations=2 skills=3 projects=4 credentials=4 education=1 experience=1".
- `pnpm seed` with `NODE_ENV=production` → "Error: seed refused: NODE_ENV is production", exit 1.

**Measurements and smoke test**
- `pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode build` (5 runs), `-Mode start` (3 runs) and `-Mode dev` (1 run). Results are in "Measurements".
- `pwsh -NoProfile -File apps/web/scripts/smoke-test.ps1` against `pnpm start`:
  - First run: 31 of 32. `//admin` returned 308 because the script did not follow Next's redirect.
  - After the script was fixed to follow redirects: 33 of 33 on the earlier build and 33 of 33 on the final build.

**Final gates**
- `pnpm typecheck`, `pnpm lint` and `pnpm test` → exit 0 (figures under AC1).
- `pnpm guard:test` in PowerShell → exit 127, "sh: command not found".
- `pnpm guard:test` in Git Bash, from the worktree root → exit 0, "Total: 16 cases, 16 passed, 0 failed".
- `git ls-files` filtered for `.env` and `media/` → only `apps/web/.env.example`.

## Tests
| Category | Executed? | Passed | Failed | Not executed (why) |
| --- | --- | --- | --- | --- |
| Unit (host boundary, env check, import ban, `assertPublic` and rich-text sanitizer) | Yes | 77 | 0 | – |
| Integration cases 1 to 3 (access) | Yes | 9 | 0 | – |
| Integration cases 4 to 6 (versions, EXIF, revalidation) | Yes | 8 | 0 | – |
| Smoke (PowerShell, `curl.exe`) | Yes | 33 | 0 | – |
| Guard test | Yes (Git Bash) | 16 | 0 | – |
| Browser CSP checks (headless Edge, scratch scripts) | Yes | – | – | Manual evidence, not committed tests |
| `payload migrate` on an empty database | No | – | – | **Unverified.** The migration was generated but never applied. Its SQL names the `"public"` schema, so it cannot be tried in a throwaway schema, and the dev branch's `public` schema was built by dev push. |

## Files
- **Created:**
  - Root: `package.json`, `pnpm-workspace.yaml` and `pnpm-lock.yaml`.
  - Docs: `docs/engineering/local-development.md` and this report.
  - `apps/web`:
    - Config: `package.json`, `.env.example`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs` and `vitest.config.mts`.
    - Scripts: `scripts/check-env.mjs`, `scripts/measure.ps1` and `scripts/smoke-test.ps1`.
    - Server and Payload: `src/payload.config.ts`, `src/proxy.ts`, `src/payload-types.ts` (generated), `src/server/host-boundary.ts` and `src/server/public-data/{index,eligibility}.ts`.
    - Content model: `src/access/index.ts`, `src/fields/content.ts`, `src/hooks/revalidate.ts`, `src/content/options.ts`, `src/collections/*.ts` (8 collections plus `shared.ts`) and `src/globals/{Profile,SiteSettings}.ts`.
    - Migrations and seed: `src/migrations/*` (generated) and `src/seed/index.ts`.
    - Styles: `src/styles/tokens.css`.
    - Payload routes: `src/app/(payload)/*`. Four files come from Payload's blank template at tag v3.96.0, with the `custom.scss` import removed. `importMap.js` is generated.
    - Public routes: `src/app/(frontend)/*` (layout, three pages, CSS Modules and fonts).
    - Tests: `tests/unit/*` (4 files), `tests/integration/*` (setup, helpers and 2 test files) and `tests/support/server-only.ts`.
- **Modified:** `.gitignore` (one addition: `apps/web/media/`) and the P1-01 row of `docs/status/project-status.md`.
- **Removed:** none from Git. Removed locally:
  - `apps/web/AGENTS.md`, untracked, written by `next dev` (see "Decisions").
  - `apps/web/.next/cache`, twice, to get cold builds.

## Decisions made without explicit instruction
1. **Payload 3.95.0 and geist 1.9.2 instead of the newest releases.** pnpm 12's default `minimumReleaseAge` blocked Payload 3.96.0 (published 2026-12-10) and geist 1.10.0, and pnpm added exclusions on its own. I removed the exclusions so the cooling period stays in force. The 3.96.0 release notes list no security fixes.
2. **ESLint 9.39.5, not 10.** `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import` do not accept ESLint 10 as a peer. pnpm flags 9.39.5 as deprecated.
3. **TypeScript 6.0.3,** the newest version that typescript-eslint accepts (`<6.1`).
4. **Scaffold from Payload's blank-template files** downloaded from GitHub (raw.githubusercontent.com, tag v3.96.0), because `create-payload-app` needs an interactive terminal. This was a read-only download of public files.
5. **Added dependencies:**
   - `pg` (dev): creates and drops the test schemas.
   - `@payloadcms/ui`: the admin.
   - `server-only`: marks the public-data module as server-only.
   - `geist` and `@fontsource/newsreader` (both OFL-1.1): the fonts, served locally through `next/font`.
   - `eslint-plugin-jsx-a11y`: accessibility lint rules.
   - `graphql`: a Payload peer dependency, even though GraphQL is disabled.
6. **`shellEmulator: true` in `pnpm-workspace.yaml`,** so scripts can set environment variables (`NEXT_TELEMETRY_DISABLED=1`) on Windows.
7. **Users: `create: () => false`.** Payload's first-user registration bypasses collection access, so the owner can still create the first account. After that, no account can be created.
8. **Media:** `resizeOptions` (at most 2560 px, never enlarged) with `withMetadata: false`. Payload stores uploads unprocessed, EXIF included, unless an adjustment such as a resize is set.
9. **Public rich text is sanitized:** `upload`, `relationship` and block nodes are dropped, and links other than custom ones are unwrapped, so private records cannot leak through a body.
10. **Revalidation failures are logged and never block a write.** Withdrawing a record must always succeed. A test covers this.
11. **Record-status selects get their own enum names** (`enum_<collection>_record_status`). Payload's default name collided with the drafts `_status` enum.
12. **The admin nonce CSP is enforced, not report-only.** The task allowed report-only; enforcing is stronger.
13. **The public CSP stays strict without hashes.** I did not add `'unsafe-inline'`. The fallback is proposed for P1-04 (**ADR needed**).
14. **`agentRules: false` and `experimental.agentUpgrade: false` in `next.config.ts`.** Next 16.5's `next dev` writes `apps/web/AGENTS.md`, which instructs agents, and offers interactive `next upgrade --agent` prompts. Agent instructions here are governed by the root `AGENTS.md`, and upgrades go through tasks. **Owner review requested.**
15. **Root `engines.node` tightened to `>=24.22.3 <25`,** the range that was tested and that Payload accepts.
16. **The smoke test follows redirects on boundary checks.** Next answers `//admin` with its own 308 to `/admin` before the proxy runs; the final status is 404.
17. **The unit test for `check-env` builds its synthetic credential URLs with the URL API.** The pre-commit guard rightly blocked them as literals. The guard was not touched.

## Deviations from the task
- **Step B2 (copying the secrets):** done by the owner. Claude Code's deny rules block every agent command that names `secrets/` or `.env.local`.
- **Step A1:** I continued at 0.78 GB free memory, on the owner's instruction.
- **Node:** upgraded by the owner (24.20.0 to 24.24.0) before the install.
- **Stop condition hit during the first measured build:** free memory went below 0.5 GB 6 times. I stopped and asked. The owner chose to close applications and re-run, and later builds stayed above the threshold.
- **`/work/[slug]` does not render the cover image.** Public media URLs are under `/api`, which is closed to public hosts.

## Security and privacy notes
- The secrets file and `.env.local` were never opened, printed or listed by the agent. `check-env` prints only "present" or "missing" and endpoint IDs. Everything ran against the dev endpoint `ep-misty-violet-bgh03em4`.
- Integration tests, the seed and `check-env` refuse the production endpoint `ep-lively-dawn-bgtujb6k`.
- Integration tests never touch `public`: each file uses its own `test_…` schema and drops it.
- Seed data is synthetic and labelled; nothing describes the owner.
- No new accounts, services or deployments.
  - External access: the Neon dev branch, the npm registry (installs), and raw.githubusercontent.com (template files).
  - Telemetry is off (Payload `telemetry: false`; `NEXT_TELEMETRY_DISABLED=1`).
  - Headless Edge ran locally with a throwaway profile in the agent's scratch folder. Edge's own start-up traffic was not inspected.
- `pg` prints an informational "SECURITY WARNING": `sslmode=require` is currently treated as `verify-full`, the strict mode.

## Problems encountered
- **Fact-forcing hook overhead:** a local hook (GateGuard) required a justification before many file writes and every destructive command. I complied each time and did not change its configuration.
- **Node too old for Payload ≥ 3.92;** `create-payload-app` needs a TTY; pnpm's cooling period (all covered above).
- **Low memory:** free memory fell to 153 MB with Chrome open during build 1.
- **Enum collision** between `status` and the drafts `_status` (fixed).
- **The pre-commit guard blocked a synthetic credential URL** in a test file (fixed in the test, not in the guard).
- **The admin had no nonces** because response headers overwrote the request's CSP (fixed).
- **Tool limitation:** headless Edge returns an empty DOM with `--blink-settings=scriptEnabled=false`, so the no-JavaScript check used the raw HTML instead.

## Known limitations
- Public pages do not hydrate under the strict CSP (see "CSP result"). That was tested with `pnpm start`; `pnpm dev` was not checked.
- No images on public pages yet.
- Unverified: `payload migrate` on an empty database.
- Next served 2 of the 8 external scripts on `/` without an `integrity` attribute. I did not investigate why.
- The public CSP rule's path pattern `/((?!admin|api).*)` also leaves out any public path that merely starts with "admin" or "api" (for example `/apiary`). No such route exists.
- `pnpm guard:test` runs only from Git Bash.
- ESLint reports 4 warnings, all in the generated migration.
- There is a single owner account; there is no path to create more.

## Remaining work
- Independent verification: P1-01-V (Codex).
- P1-04: per-response script hashes for public pages (ADR first), an eligibility-checking public media route, and a first `payload migrate` on an empty production database.

## What the verifier should check first
1. `git diff f6053ea..HEAD --stat` against the write scope. Every path is under `apps/web/`, `docs/engineering/local-development.md`, `docs/reports/P1-01-report.md`, `docs/status/project-status.md` (P1-01 row only), the root `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` or `.gitignore` (one addition).
2. Every function in `apps/web/src/server/public-data/index.ts` uses `overrideAccess: false` (through `ANONYMOUS`), `select`, depth and `assertPublic`. *(Inaccurate for the globals; see "C1 corrections", claim 1.)*
3. Add a `payload` import under `src/app/(frontend)` and watch `pnpm --filter web test:unit` fail.
4. Write your own leak test, for example a public course under a private program (already a fixture in `access.int.test.ts`) or a private cover.
5. Run `curl.exe` against `pnpm start` with `Host: public.example`, and read the `/` CSP header. Running `smoke-test.ps1` covers both.
6. Re-measure with `measure.ps1 -Mode start`, with Chrome closed.

## Recommended next actions
- Owner: review decision 14 (Next.js agent files and upgrade prompts), and create the admin account (`docs/engineering/local-development.md`, section 4).
- Architect: write the ADR for hash-based CSP at the edge (P1-04), based on the prototype result above.

## C1 corrections (P1-01-C1, 2026-12-11)
Task: `.scratch/handoff/wave-4/P1-01-C1-corrections.md`, bound by ADR-0010 (D2 and D4) and answering the P1-01-V review. The branch continued from `1fefbb1`. Commands ran from the worktree root in PowerShell unless marked (Git Bash). This agent was the only heavy agent.

### C1.1 Catch-up with `main`
- `git merge main` (a merge, not a rebase). There was one conflict, in `docs/status/project-status.md`. I kept `main`'s P0-06, P0-06-V and P1-01-V rows and put the P1-01 row in place of `main`'s "Planned" P1-01 row. Merge commit: `5b2618e`.
- (Git Bash) `sh tools/guard/test-guard.sh`: `Total: 21 cases, 20 passed, 0 failed, 1 skipped`. The skipped case is B16 ("not creatable on this platform"); ADR-0010 D8 gives B16 on Windows to P0-07.

### C1.2 Cache ceiling (ADR-0010 D2)
**Root cause, read from the installed Next.js 16.5.1:**
- A cached page older than its `expire` is regenerated before it is served: `IncrementalCache.get` marks it `isStale = -1`, and `ResponseCache.handleGet` then skips the early stale response.
- `expire` defaulted to one year (`expireTime` 31,536,000), which is why P1-01-V saw `stale-while-revalidate=31535700`.
- Setting `expireTime` alone would not fail closed. When a regeneration fails, `retainPreviousCacheEntry` (`next/dist/server/response-cache/index.js`) writes the previous value back with a new timestamp and a revalidate of 3 to 30 seconds. The old HTML would then be served again, and indefinitely while regeneration keeps failing.

**Changes:**
- `revalidate = 60` on `/`, `/record` and `/work/[slug]` (was 300).
- `expireTime: 300` in `apps/web/next.config.ts`.
- New `apps/web/cache-handler.mjs`, registered as `cacheHandler`. It is Next.js's own `FileSystemCache` with that one write-back dropped.
  - A write-back is recognised by object identity: Next.js passes back the exact value object that `get()` returned, while a successful render always produces a new object.
  - The entry therefore keeps its original timestamp. Once it is 300 seconds old, every request regenerates it first, and a failure is an error response.
  - This is not dynamic rendering: the pages stay static and incrementally regenerated.
- **Dependency on a Next.js internal:** the handler subclasses `next/dist/server/lib/incremental-cache/file-system-cache.js`. Next.js is pinned to exactly 16.5.1. A unit test fails if the installed write-back call changes, so an upgrade has to revisit the handler.
- **Comments made true:** `src/hooks/revalidate.ts:7` used to say that the routes' 5-minute revalidate period was the hard ceiling. That was false, because the old HTML could be served for a year. It now describes the 60-second regeneration, the 300-second `expireTime` and the fail-closed handler. The catch-block comment in the same file, the home page comment and the code map in `docs/engineering/local-development.md` were corrected the same way.
- **Tests:** `tests/unit/cache-handler.test.ts` has 3 tests.
  - A write-back keeps the original entry.
  - A fresh render replaces it.
  - The installed Next.js still writes back `previousIncrementalCacheEntry.value`.
  - Mutation check: with the skip removed, the first test failed (`Tests 1 failed | 2 passed`). Restored: 3 passed.

**Build output (`apps/web/.next`):**
- `prerender-manifest.json`: `/`, `/record`, `/work/demo-public-flagship` and `/work/demo-linked-private-skill` all have `initialRevalidateSeconds 60` and `initialExpireSeconds 300` (were 300 and 31,536,000).
- `required-server-files.json`: `cacheHandler` is `cache-handler.mjs`, and `expireTime` is 300.

**Served headers** (`pnpm start`, second request to each route): `/`, `/record`, `/work/demo-public-flagship` and the three example pages all returned `Cache-Control: s-maxage=60, stale-while-revalidate=240`, which totals 300.

### C1.3 Withdrawal proof with synthetic data
**Setup:**
- Production build, `pnpm start` on `localhost:3000`, the `dev` database.
- A scratch script created three published, public projects: "Example Withdrawal A/B/C (synthetic)", slugs `example-c1-a/b/c`, tier standard. It also created one synthetic admin user, `example-c1@example.com`, whose random password was never printed.
  - The script lived in a Git-ignored folder, was never committed, and was deleted afterwards.
- Cleanup output: `remaining example projects 0 users 0`. The password file was deleted. A search of the final build's `.next/server` found no "Example Withdrawal" text.

**a. Normal withdrawal: pass.**
- The hook's `revalidatePath` only reaches the cache from inside the Next.js server. A Local API script in a separate process would fire the hook, but its revalidation could not reach the running server.
- So the unpublish went through Payload's REST API on the admin host, which runs the same Local API operation and hooks inside the server: `PATCH /api/projects/8` with `{"_status":"draft"}`, authenticated as the synthetic user.
- Before: HTTP 200, title present. Unpublish sent at 18:42:19 (HTTP 200).
- The first sample after the call returned, at t+4.5 s, was **HTTP 404, title absent**. Most of the 4.5 seconds is the PATCH call itself.

**b. Hook disabled: pass.**
- The Local API unpublished B from a scratch script with `context: { disableRevalidate: true }` on that one write. This is the existing switch that scripts outside Next.js use: the hook runs and revalidates nothing. No code change or environment flag was needed.
- B's cached page was generated at about 18:42:01. B was unpublished at 18:43:08 (`2026-12-11T16:43:08Z`).

| Sample (t from unpublish) | Status | `x-nextjs-cache` | Project shown |
| --- | --- | --- | --- |
| t+0 s | 200 | STALE (copy 67 s old; starts a regeneration) | yes |
| t+16 s | 404 | HIT | no |
| t+32, 48 s | 404 | HIT | no |
| t+63 s | 404 | STALE | no |
| t+79 to t+110 s (3 samples) | 404 | HIT | no |
| t+126 s | 404 | STALE | no |
| t+141 to t+172 s (3 samples) | 404 | HIT | no |
| t+187 s | 404 | STALE | no |
| t+203 to t+234 s (3 samples) | 404 | HIT | no |
| t+249 s | 404 | STALE | no |
| t+265 to t+296 s (3 samples) | 404 | HIT | no |
| t+311 s | 404 | STALE | no |
| t+327, 342 s | 404 | HIT | no |

The project was last shown at t+0, from a copy 67 seconds old. It was never shown from t+16 s to t+342 s (22 samples, every 15 s).

**c. Regeneration failure: pass.**
- C was regenerated on the normal server at 18:50:29 (`x-nextjs-cache: REVALIDATED`), and that server was stopped.
- The server was restarted with `DATABASE_URL` set to a synthetic Postgres URL with placeholder credentials, pointing at port 9 on `127.0.0.1`, where nothing listens. It was set only in that process's environment. Next.js does not let `.env` files override an existing environment variable. The secrets file was neither read nor edited.
- A page that had never been cached returned HTTP 500, which shows that the database was unreachable. The server log has 208 "cannot connect to Postgres" lines, all `ECONNREFUSED 127.0.0.1:9`.

| Age of C's cached copy | Status | `x-nextjs-cache` | Project shown | `/` (already expired) |
| --- | --- | --- | --- | --- |
| 21, 37, 52 s | 200 | HIT | yes | 500 |
| 68 s to 299 s (16 samples) | 200 | STALE; every regeneration failed | yes | 500 |
| 314, 330, 345, 360, 376, 391 s | **500** | none | **no** | 500 |

- After the 300-second expiry every response was an error, never the old page.
- The handler took part. Without it, the first failed regeneration at 68 s would have re-stamped the entry with a 30-second revalidate. The next samples would then show HIT, not STALE, and the page would have stayed in service after 300 s.
- Both servers were stopped by process tree, and `netstat` showed no listener left on port 3000.

### C1.4 Startup measurement (ADR-0010 D4)
**Conditions:**
- `measure.ps1 -Mode start`, five runs back to back.
- This agent was the only heavy process. Small MCP helper processes used about 125 MB, and one Chrome window was open.
- Same source as the final commit.
- The "`/` age" column is the age of the stored `/` page at launch, read from its `.meta` file.

| Run | `/` age at launch | First 200 on `/` | Idle after 60 s (max while idle) | Free memory before |
| --- | --- | --- | --- | --- |
| 1 | 976 s (expired) | **4.7 s** | 121 MB (150) | 947 MB |
| 2 | 61 s | 1.5 s | 114 MB (150) | 1,013 MB |
| 3 | 58 s | 1.7 s | 114 MB (150) | 776 MB |
| 4 | 58 s | 1.4 s | 119 MB (150) | 869 MB |
| 5 | 58 s | 1.5 s | 119 MB (150) | 1,046 MB |

- **Median 1.5 s: met under ADR-0010 D4.** Run 1 (4.7 s) is recorded as variance.
- Idle memory is far below the 350 MB budget. P1-01-V's single run of 3.331 s stands as recorded.
- **Finding for the architect:** the variance is systematic.
  - Under D2, a start more than 300 seconds after the last regeneration of `/` must regenerate `/` before the first response, and that waits for Payload start-up and the database.
  - Both such starts in this task missed 3 s: run 1 at 4.7 s, and the first start after the build in C1.3 at 9.3 s.
  - This is the normal state after a deploy of an older build or a restart after a quiet period. Whether R10's first-response target should cover this case, or a warm-up request should be part of deployment, is a decision for P1-04.

### C1.5 Builds and the memory stop condition
| Build | Result | Free memory |
| --- | --- | --- |
| After the cache changes (18:34) | Exit 0, 47 s, peak node 748 MB | 813 MB before. One dip below 512 MB: 4 consecutive samples from 8.3 to 16.8 s (452, 434, 447, 503 MB), then 587 MB or more |
| Final (19:07) | Exit 0, 29 s, peak node 695 MB | 975 MB before. One sample below 512 MB (507 MB). 1,359 MB after |

Each build had a single low-memory episode, not two, so the stop condition ("below 0.5 GB twice during a build") was not met. Free memory stays tight on this 8 GB laptop.

### C1.6 Corrected claims
1. **`assertPublic` and depth.** The Summary and "What the verifier should check first" said that every public read uses depth 1 and `assertPublic`. Accurate statement, matching P1-01-V:
   - Every read in `src/server/public-data` is anonymous (`overrideAccess: false`, `draft: false`) with an explicit `select`.
   - The collection reads (`listFlagshipProjects`, `getProjectBySlug`, `listCredentialsGrouped`) use depth 1 and call `assertPublic` on every document. Their relationships are filtered by eligibility (`publicRelation` and `publicRelations`).
   - `listProjectSlugs` uses depth 0 and `assertPublic`.
   - The globals (`getProfile`, `getSiteSettings`) use `findGlobal` at depth 0 and the shared `isEligible` check, and return `null` when not eligible. They do not call `assertPublic`.
2. **The 300-second ceiling.** The Summary ("regenerated within 5 minutes"), the page comments and `revalidate.ts:7` presented the 300-second revalidate as a hard ceiling. It was not: the served header allowed `stale-while-revalidate=31535700`, and a failed regeneration kept the old HTML. The ceiling is now real: 60-second regeneration, a 300-second hard limit, and fail closed. C1.3 proves it on a production build.
3. **Startup.** The "Met" verdict rested on two runs. It is superseded by C1.4.

### C1.7 Gates (final code)
| Command (worktree root) | Result |
| --- | --- |
| `pnpm typecheck` | Exit 0 |
| `pnpm lint` | Exit 0; 0 errors, the same 4 warnings in the generated migration |
| `pnpm test` | Exit 0; 7 files, 97 tests passed (80 unit, 17 integration), 150.68 s |
| `pnpm build` (through `measure.ps1 -Mode build`) | Exit 0 (C1.5) |

### C1.8 Files changed
- New: `apps/web/cache-handler.mjs`, `apps/web/tests/unit/cache-handler.test.ts`.
- Changed: `apps/web/next.config.ts`; `apps/web/src/app/(frontend)/page.tsx`, `record/page.tsx` and `work/[slug]/page.tsx`; `apps/web/src/hooks/revalidate.ts` (comments only); `docs/engineering/local-development.md` (one code-map row); this report; the P1-01 row of `docs/status/project-status.md`.
- Merge: `5b2618e` brought in `main`'s files unchanged, apart from the `project-status.md` resolution.

### C1.9 Known limitations and Unverified
- **Downstream caches:** the 300-second ceiling is enforced at the origin. A CDN counts `s-maxage` plus `stale-while-revalidate` from the moment it receives a page, and Next.js sends no `Age` header. A page served by the origin at 299 seconds could therefore be held for up to 300 more seconds downstream. There is no downstream cache yet. P1-04's edge design must split the budget or pass the age on.
- **Database outages:** failing closed means that a database outage longer than 300 seconds turns public pages into errors. This is ADR-0010 D2's intended trade-off. The error is Next.js's default 500 page.
- **Unverified:**
  - `pnpm dev` with the handler (Next.js bypasses the page cache in development).
  - Behaviour behind any CDN.
  - A Next.js version other than 16.5.1.
  - Hydration (unchanged; ADR-0010 D3).
