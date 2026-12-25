# Local development: the web app (`apps/web`)

**Status:** Implemented in P1-01. Verified on the owner's laptop (Windows 11, 7.8 GB RAM) on 2026-12-11.

The web app is one Next.js application with Payload CMS inside it: the public site, the admin at `/admin` and Payload's REST API at `/api`. It runs against the Neon `dev` branch. Nothing here deploys anything.

Unless a step says otherwise, every command runs in **PowerShell 7, from the repository root** of the checkout or worktree you are working in (for example `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01`).

## 1. Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | 24.22.3 or later on the 24 line (24.24.0 tested) | Payload 3.95 refuses older 24.x releases. Check with `node -v`. |
| pnpm | 12.29.0 | Installed for the user with `npm install -g pnpm@12.29.0`. The version is pinned in `packageManager`. |
| Git for Windows | any current | Git Bash provides `sh`, which `pnpm guard:test` needs. |
| PowerShell | 7 | The scripts in `apps/web/scripts/*.ps1` use PowerShell 7 syntax. |

You also need network access to the Neon `dev` branch, and enough free memory (section 7). pnpm settings live in `pnpm-workspace.yaml`. pnpm's default `minimumReleaseAge` cooling period stays on, which is why Payload is pinned to 3.95.0.

## 2. Secrets: how they get into a worktree

The app needs `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `PAYLOAD_SECRET`. `apps/web/.env.example` lists the names, without values.

- The values live outside the repository, in `PrinceHQ\secrets\web.env.local`, which only the owner holds.
- Each checkout or worktree needs its own copy at `apps\web\.env.local`. Git ignores it, and the pre-commit guard blocks it.
- **The owner makes the copy.** Claude Code's deny rules block agents from reading `secrets/` or `.env.local` (ADR-0008 R13). From the root of a worktree under `PrinceHQ\worktrees\`:

  ```powershell
  Copy-Item ..\..\secrets\web.env.local apps\web\.env.local
  ```

  From the main checkout (`PrinceHQ\platform`), the source is `..\secrets\web.env.local`.
- Check the copy with `pnpm check-env`. It prints whether each value is present and each URL's Neon endpoint ID, never a password or a full URL. Exit code 0 means OK and 1 means missing or unreadable. Exit code 2 means **STOP**: a URL points at the production branch `ep-lively-dawn-bgtujb6k`.

### Two database branches: `dev` and `content` (ADR-0013)

| Branch | Holds | Env file in `PrinceHQ\secrets\` | Copied to | Used by |
| --- | --- | --- | --- | --- |
| `dev` | Synthetic data only: the seed, the integration tests' `test_…` schemas, the smoke test | `web.env.local` | `apps\web\.env.local` in each worktree under `PrinceHQ\worktrees\` | Agents and their worktrees |
| `content` | The owner's real content and admin account | `content.env.local` | `apps\web\.env.local` in the main checkout `PrinceHQ\platform` | The owner only |

- The owner makes both copies, as above. For the main checkout, from `PrinceHQ\platform`: `Copy-Item ..\secrets\content.env.local apps\web\.env.local`.
- **Agents never read either file**, nor any `.env*` file but `.env.example`, and never print their values. Claude Code's deny rules enforce this (ADR-0008 R13).
- An agent never runs a command against the `content` branch: agents work only in worktrees, whose env file points at `dev`.
- `pnpm seed` refuses, writes nothing and exits with code 1 when the database holds non-synthetic content: when the Profile name (published or draft) is not "Demo Owner" or the Site settings `siteName` is not "PrinceHQ (local demo)". Its message never repeats the stored values. An empty database passes.
- Integration tests run in their own `test_…` schema on whatever branch the env file names, and refuse any other schema (`tests/integration/helpers.ts`).
- Admin screenshots (P2-03): on the `dev` branch only, `apps/web/scripts/screenshots.ts` (`pnpm --filter web screenshots`, section 5) creates a throwaway user `screenshot@example.invalid` through the Local API, with a random password held only in memory, and deletes it afterwards. It refuses a database that fails the seed's check.

**Which connection is used where:** when `NODE_ENV` is not `production` (`pnpm dev`, schema push, `pnpm seed`, `pnpm test`, migrations), the app uses `DATABASE_URL_UNPOOLED` (direct). When `NODE_ENV` is `production` (`pnpm build`, `pnpm start`, the deployed runtime), it uses `DATABASE_URL` (pooled). So locally, build and start use the dev branch's pooled URL. The rule lives in `apps/web/src/payload.config.ts`.

## 3. First run

Run these steps one after another, in order:

1. Run `pnpm install`. It takes about 4 minutes the first time, and about 35 seconds after that.
2. The owner copies the secrets, then runs `pnpm check-env` (section 2).
3. Run `pnpm dev`. The first page compiles in about 45 seconds. In dev mode, Payload pushes schema changes into the `dev` branch's `public` schema.
4. Optional: in a second PowerShell window at the repository root, run `pnpm seed` (about 1 minute). It loads synthetic demo content, every record labelled "(synthetic)". Running it again changes nothing. It refuses `NODE_ENV=production`, the production endpoint, and a database with non-synthetic content (section 2, "Two database branches").

## 4. Creating the owner's admin account

1. With `pnpm dev` running, open <http://localhost:3000/admin>.
2. While no user exists, Payload shows **Create First User**. Enter your email address and a strong password.
3. After that, the form is no longer offered. Users allow no other creation (`create: () => false`), so the app has a single owner account by design.
4. Sessions expire after 2 hours. Five failed logins lock the account for 15 minutes.

The admin and `/api` answer only on admin hosts, by default `localhost:3000` and `127.0.0.1:3000` (set `ADMIN_HOSTS` to change them). On any other host they return 404 (ADR-0008 R4). The account is stored in the branch that `apps\web\.env.local` names: the owner's real account belongs in the `content` branch (section 2).

## 5. Commands

All from the repository root, in PowerShell unless the row says otherwise.

| Command | What it does | Time and memory measured in P1-01 |
| --- | --- | --- |
| `pnpm dev` | Dev server on <http://localhost:3000> | First compile about 45 s; about 1 GB once the admin has compiled |
| `pnpm build` | Production build (includes TypeScript) | 40 to 75 s cold; peak about 1.4 GB |
| `pnpm start` | Serves the last build on port 3000 | First response in about 2 s; about 90 MB idle |
| `pnpm seed` | Synthetic demo content | About 1 min |
| `pnpm import:content <folder>` (add `--dry-run`, `--verbose`) | Imports a content package as drafts; new records are private, existing ones keep their visibility (`docs/content/content-package.md`) | Seconds for a small package |
| `pnpm check-env` | Checks `apps\web\.env.local` | Instant |
| `pnpm typecheck` / `pnpm lint` | `next typegen` with `tsc --noEmit` / ESLint | About 15 s each |
| `pnpm test` | Unit and integration tests. Each integration file runs in its own `test_…` schema on the dev branch, created and dropped by the run | About 6 min in P1-01; 27 min on 2026-12-14 (P2-03), when each integration file's schema push took about 4 min |
| `pnpm --filter web test:unit` | Unit tests only | Seconds |
| `pnpm guard:test` | Tests the pre-commit guard | **Git Bash only**: it needs `sh` |
| `pwsh -NoProfile -File apps/web/scripts/smoke-test.ps1` | Checks every public route, the host boundary, the headers, the seed's private and contact values and the POST contact channels against a running `pnpm start`. Add `-BaseUrl http://localhost:3100` for another port. | About 1 min (P2-01 estimate, not measured) |
| `pwsh -NoProfile -File apps/web/scripts/measure.ps1 -Mode build` (or `start`, `dev`) | Memory measurement (ADR-0008 R10). The script starts and stops the command itself | As the command, plus 60 s idle |
| `pnpm --filter web seed:grow` | After `pnpm seed`: about 1,100 invented records more, to see the site at the size of three years from now (`review-process.md`). Refuses a database with real content. Does nothing the second time | About 30 s |
| `pnpm --filter web screenshots <base-url> <folder>` | Screenshots of the Control Room and of `/record` and `/about` (desktop and 390 px) through headless Edge (P2-03). Needs `pnpm start` with `ADMIN_HOSTS` naming the base URL's host, for example `$env:PORT = 3100; $env:ADMIN_HOSTS = 'localhost:3100'; pnpm start`, and the seed. Dev branch only (section 2) | About 30 s (P2-03) |
| `pnpm --filter web payload migrate:create <name>` | New migration in `apps/web/src/migrations` after a schema change | Seconds |

`pnpm dev` and `pnpm start` both use port 3000, so run only one of them at a time. To serve on another port, set `PORT` first, for example `$env:PORT = 3100; pnpm start`, then open <http://localhost:3100>. The admin and `/api` still answer only on the hosts in `ADMIN_HOSTS`. The smoke test needs `pnpm start` running in another window. On this laptop, run build, test and dev one at a time. To stop a server, press Ctrl+C.

## 6. Layout

| Path | Purpose |
| --- | --- |
| `apps/web/src/app/(frontend)` | Public routes (P2-01): `/`, `/projects`, `/projects/[slug]`, `/archive`, `/archive/[slug]`, `/record`, `/record/[slug]`, `/writing`, `/writing/[slug]`, `/colophon`, `/correspondence` (with the POST-only `/correspondence/email` and `/correspondence/whatsapp`), `/ask`, `/about` and `/cv`. Pages are static where they can be, regenerated on publish or after 60 seconds, never served older than 300 seconds (`expireTime` and `apps/web/cache-handler.mjs`), and styled with CSS Modules on `src/styles/tokens.css`. They read data only through `src/server/public-data`, and a unit test fails on any Payload import. |
| `apps/web/src/app/(payload)` | The admin and the REST API. GraphQL is disabled. |
| `apps/web/src/server/public-data` | The only door to public data: `overrideAccess: false`, explicit `select`, depth 1, and `assertPublic` on every record |
| `apps/web/src/collections`, `globals`, `access`, `fields`, `hooks` | Content model v1. Records are private by default; anonymous readers see only records that are published and public. |
| `apps/web/src/proxy.ts` | Host boundary, and the admin's per-request nonce CSP |
| `apps/web/src/migrations`, `apps/web/src/seed` | Generated migrations; `pnpm seed` |
| `apps/web/src/components`, `apps/web/src/blocks` | Museum components and exhibit blocks (server components with CSS Modules); the block field definitions |
| `apps/web/src/server/correspondence` | The Correspondence form's server action, the rate limit, and the two POST contact channels |
| `apps/web/src/import`, `apps/web/scripts/import-content.ts`, `apps/web/content-examples` | The content import and a synthetic example package |
| `apps/web/media/` | Uploads on local disk. Ignored by Git; EXIF metadata is removed on upload. |

## 7. Troubleshooting: low memory

- In P1-01, a cold `pnpm build` with Chrome open took free memory down to 153 MB. With Chrome closed, free memory stayed at 517 MB or more.
- Before a build or a test run, close Chrome and other heavy apps. Check free memory, in GB, with `[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 2)`.
- Run one heavy command at a time, and stop `pnpm dev` when you are not using it. A warm build, which reuses `apps\web\.next\cache`, peaks at about 700 MB instead of 1.4 GB.
- Do not raise Node's memory limit to work around a freeze. Close applications and run the build again.

## 8. Known behaviour

- **Public pages do not hydrate.** The public CSP is strict (`script-src 'self'`, no `'unsafe-inline'`), so the browser blocks the inline scripts Next.js adds. Pages render fully as server HTML, and links do normal page loads. The proposed fix, per-response script hashes at P1-04, is in the P1-01 report. This was tested with `pnpm start`; behaviour under `pnpm dev` was not checked.
- **Public pages show no images yet.** Media files are served under `/api`, which is closed to public hosts. Figures, the About portrait and organisation logos show a placeholder or a monogram until P1-05.
- **The contact email and WhatsApp number are never in a GET response.** The Correspondence page offers two buttons that POST to `/correspondence/email` (a small noindex, no-store page) and `/correspondence/whatsapp` (a 303 to `wa.me`). Both, and the inquiry form, allow 5 attempts per visitor per 10 minutes, counted in the memory of one server process.
- **Telemetry is off:** Payload has `telemetry: false`, and the scripts set `NEXT_TELEMETRY_DISABLED=1`. Next.js agent files (`agentRules`) and upgrade prompts (`experimental.agentUpgrade`) are also turned off.
- `pg` prints an informational "SECURITY WARNING" about `sslmode=require`; it currently treats that mode as `verify-full`. ESLint reports 4 warnings, all in the generated migration, which is kept as generated.
