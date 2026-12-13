# P1-01: Application foundation (Next.js 16 and Payload 3 on Neon, local)

| Field | Value |
| --- | --- |
| Phase | T1, Foundation |
| Risk tier | R2 |
| Implementer | Claude Code |
| Verifier | Codex (task P1-01-V, issued after this report) |
| Branch | `task/P1-01-app-foundation`, created from the tip of `task/P0-04-phase-zero-closeout` (stacked; nothing merges before its predecessors are verified) |
| Worktree | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P1-01` |
| Heavy commands | **Yes.** This is the only heavy agent (ADR-0008 R12). A Codex review may run alongside. |
| Expected duration | 2 to 3 hours. Downloads of about 0.5 to 1 GB. The laptop must stay awake, plugged in and online. |
| Binding inputs | ADR-0003, ADR-0004 and ADR-0007 (as amended); ADR-0008 (R2, R3, R4, R6, R7, R9, R10, R12, R13); `docs/architecture/*`; `docs/security/security-baseline.md`; `docs/design/design-system-approach.md`; `docs/engineering/standards.md` |

## Goal
A running local foundation that the rest of PrinceHQ is built on. It is **not** a throwaway proof of concept. It includes:
- the pnpm workspace;
- the Next.js app with Payload embedded;
- content model v1;
- the public-data boundary;
- the admin and API host boundary;
- design tokens and three public routes;
- tests;
- laptop measurements.

No real facts about the owner go in. Real content arrives later through the content pipeline.

## Versions (exact versions recorded in the report)
- **Runtime:** Node 24 (installed). `engines`: `>=24.11 <27`.
- **pnpm:** install for the user with `npm install -g pnpm@latest`, then pin `packageManager`.
- **Next.js:** latest 16.x, at least 16.2. `react` and `react-dom` as Next.js requires.
- **Payload:** `payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`, all on the **same latest 3.x** (at least 3.73). **Not 4.x beta.**
- **Tooling:** `typescript` (strict), `sharp` (Payload image processing), `vitest`, ESLint flat config with `eslint-config-next`.
- **Not used:** no Tailwind (ADR-0007: CSS Modules and tokens). No other runtime dependency without a one-line justification in the report.
- If any peer-dependency conflict would need `--force` or `--legacy-peer-deps`, **stop** (see Stop conditions).

## Steps

### A. Preconditions (PowerShell)
1. **Memory.** Check free memory: `(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory`.
   - If under 1.5 GB, list the top 8 processes by working set (`Get-Process | Sort-Object WS -Descending | Select-Object -First 8 Name, @{n='MB';e={[int]($_.WS/1MB)}}`).
   - Ask the owner to close what he can. Continue once at least 1.5 GB is free, or once he says to continue anyway; record which.
2. **Base.** `git rev-parse task/P0-04-phase-zero-closeout` must match the SHA in `docs/reports/P0-04-report.md` on that branch.
3. **Worktree.** From `platform`: `git worktree add ../worktrees/P1-01 -b task/P1-01-app-foundation task/P0-04-phase-zero-closeout`. Work only inside it from here on.

### B. Secrets (ADR-0008 R13)
1. `Test-Path ..\..\secrets\web.env.local`, from the worktree root. If it is missing, **stop**. Tell the owner to complete "Owner step: Neon dev branch and secrets file" from the architect's message, then resume when he says done.
2. `Copy-Item ..\..\secrets\web.env.local apps\web\.env.local` after `apps/web` exists. **Never** display, read or print this file or the source file. No `Get-Content`, `cat`, `type`, and no Read tool.
3. `apps/web/scripts/check-env.mjs` loads the env file and prints only which of `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `PAYLOAD_SECRET` are present or missing, never their values.
4. Connection rule: local development, schema push and migrations use `DATABASE_URL_UNPOOLED` (direct). The pooled `DATABASE_URL` is for the deployed runtime. Document this in the config and in `docs/engineering/local-development.md`.

### C. Workspace scaffold
- **Root `package.json`:** private; `packageManager`; `engines`; scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `guard:test` (runs `tools/guard/test-guard.sh` through `sh`).
- **`pnpm-workspace.yaml`:** packages `apps/*`. Put pnpm settings here, **not** in `.npmrc` (`.npmrc` is ignored and blocked by the guard).
- **`.gitignore`:** additions only. `apps/web/media/`, `*.tsbuildinfo`, and anything else the scaffold generates that must not be committed.

### D. The app (`apps/web`)
- Use the official Payload blank template for Postgres (`create-payload-app`), or Payload's documented install into an existing Next.js app. Choose one and say why. The result has:
  - the route groups `src/app/(frontend)` and `src/app/(payload)`;
  - `src/payload.config.ts`;
  - generated types.
- Database adapter: `@payloadcms/db-postgres`, with the connection rule from B4. Development uses schema push against the **dev branch only**.
- Create the initial migration with `payload migrate:create` and commit it under `src/migrations/`. Push stays disabled outside development.
- Disable GraphQL (`graphQL.disable: true`) and remove its route (ADR-0008 R4).

### E. Content model v1 (`docs/architecture/content-model.md`, narrowed by ADR-0008 R9)
**Collections:**
- **Users:** authentication. Owner only. No public read. No sign-up after the first user.
- **Media:** upload to local disk at `apps/web/media/` (ignored). Image metadata is stripped by sharp.
- **Organizations.**
- **Projects:**
  - `tier`: flagship, standard or lab;
  - `status`: concept, prototype, alpha, in use, paused, completed or archived;
  - slug, summary, rich-text body, cover media;
  - relationships to skills and organizations.
- **Credentials:**
  - `kind`: program, course or single;
  - `parent` (a course points to its program);
  - issuer → Organization;
  - status;
  - `credentialId`, with a separate `publishCredentialId` flag;
  - `verificationUrl`.
- **Education:** `status`: in progress, coursework completed, graduated or discontinued. Institution → Organization.
- **Experience:** organization, role, dates, a confidentiality flag on the organization name.
- **Skills:** a fixed `discipline` set of about 6 values. No percentages.

**Globals:** `Profile` and `SiteSettings`.

**Every content collection gets:**
- drafts and versions (`maxPerDoc` 20);
- `visibility` (`public | private`, default `private`);
- `verification` (`unverified | verified`, default `unverified`);
- internal fields `sources` and `internalNotes`, with field-level access so they are **never** readable anonymously.

**Access:**
- Read: a logged-in user reads everything. Anonymous reads are limited to `_status = published` **and** `visibility = public`.
- Create, update and delete: logged-in users only.

### F. Public-data module (ADR-0008 R2)
- `apps/web/src/server/public-data/`, marked `server-only`. Functions:
  - `getProfile()`
  - `getSiteSettings()`
  - `listFlagshipProjects()`
  - `getProjectBySlug(slug)`
  - `listProjectSlugs()`
  - `listCredentialsGrouped()` (programs with their courses nested)
- Each function:
  - passes `overrideAccess: false` with no user;
  - uses an explicit `select` of public fields;
  - limits depth;
  - runs a final `assertPublic()` on every returned document and every populated relationship. A private relationship is dropped, never thrown.
- Test: fail if any file under `src/app/(frontend)` imports `payload`, `@payload-config` or `getPayload`.

### G. Admin and API host boundary (ADR-0008 R4)
- Next.js 16 `proxy.ts` (formerly middleware):
  - if the request's host is not in `ADMIN_HOSTS` (default `localhost:3000,127.0.0.1:3000`), and the path starts with `/admin` or `/api`, return 404;
  - exception: an allow-list `PUBLIC_API_ALLOWLIST`, empty for now.
- Unit-test the decision function with several host values.

### H. Withdrawal groundwork (ADR-0008 R3)
- `afterChange` and `afterDelete` hooks on content collections call `revalidatePath` or `revalidateTag` for the affected public routes whenever a document enters **or leaves** the published-and-public state.
- Test with the revalidation functions mocked: unpublish → called; public → private → called; a draft edit of a private record → not called.

### I. Public routes and design tokens (Strata, ADR-0007)
- **Tokens.** `apps/web/src/styles/tokens.css`, CSS custom properties taken from the approved concept:

  | Group | Values |
  | --- | --- |
  | Base colors | ink `#0E0F0F`, paper `#F3EFE7`, text-on-ink `#ECE8E1`, muted `#A29C92`, line `#2A2D30` |
  | Accent | `#7B93FF` |
  | AXIIS surface | `#0A0A0F`, accent `#9F99FF` |
  | Radii | 6 px and 10 px |
  | Other | a spacing scale; a type scale with a 88 px display size, 48 px section titles and 17 to 19 px body text |

- **Fonts.** Geist, Geist Mono and Newsreader italic, self-hosted through `next/font`.
- **Routes.** Static generation with revalidation; data only from the public-data module; CSS Modules; content visible without JavaScript; no animation library.
  - `/`: hero (name, positioning line and "Now" line from Profile), flagship cards, the record teaser and the footer.
  - `/work/[slug]`: a project page.
  - `/record`: credentials grouped by program.
- **No photographs.** The owner's portrait arrives later, only after approval, into `apps/web/public` (the only image location the guard allows).

### J. Demo seed
- `pnpm seed` creates **synthetic** records that are obviously examples ("Example Flagship A", "Example Course 1" and so on). Never facts about the owner.
- Idempotent. Refuses to run when `NODE_ENV=production`.
- Includes at least:
  - one public published flagship;
  - one private flagship;
  - one draft;
  - a program with two courses (one of them private);
  - a public project linked to a private skill.

### K. Security headers and CSP (ADR-0008 R7)
- Headers through `next.config` `headers()`:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` that denies camera, microphone and geolocation
  - `frame-ancestors 'none'` and `X-Frame-Options: DENY`
  - HSTS in production only
- Public CSP: try a hash-based policy without `'unsafe-inline'` scripts on the statically built home page (Next.js `experimental.sri` or equivalent). Report exactly what worked.
- Admin: its own policy. Report-only is acceptable in P1-01 if Payload's admin needs inline scripts; record what it needs.

### L. Tests (Vitest)
- **Unit tests:**
  - host boundary;
  - env check;
  - import ban;
  - `assertPublic`.
- **Integration tests** run against the dev branch in an **isolated schema or database** that the test run creates and drops (for example Payload's `schemaName`). Never the demo data in `public`. Cases:
  1. Anonymous access through the REST API and through the public-data module: a draft is not visible; private and published is not visible; public and published is visible. Show the access rule's test **failing before** the rule is added and passing after. Record both runs.
  2. A public project with a populated private skill or credential: the private record is absent. The private fields `sources`, `internalNotes`, and `credentialId` when its flag is false, are absent.
  3. The Local API with its default `overrideAccess` **does** return private records. This documents why the module exists.
  4. Versions: an update creates a version, and restoring the previous version works.
  5. Media: upload an image generated in the test **with** EXIF metadata; the stored file has none.
  6. Revalidation hook cases from H.
- **Smoke test** (PowerShell, no browser): `pnpm build`, then `pnpm start`. Fetch `/`, `/record` and one `/work/<slug>` → 200. `/admin` with `Host: localhost:3000` → 200 or a redirect. `/admin` and `/api/users` with `Host: public.example` → 404. Use `curl.exe`.

### M. Measurements (ADR-0008 R10)
Sample the summed `WorkingSet64` of `node` processes every 2 seconds:

| Phase | What to record |
| --- | --- |
| `pnpm dev` | After the first page compiles, and steady state |
| `pnpm build` | Peak |
| `pnpm start` | Idle, and seconds to the first 200 |

Also record free memory before and after. Compare with the budgets. A miss is reported, not tuned blindly.

### N. Quality gates
- `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` all pass.
- Commit at milestones, with the guard active. Never use `--no-verify`.

### O. Documentation, report and stop
- `docs/engineering/local-development.md`:
  - prerequisites;
  - how secrets get into a worktree;
  - commands;
  - how the owner creates his admin account;
  - a troubleshooting note for low memory.
- `docs/reports/P1-01-report.md` from the template, including exact versions, test results and measurements.
- Update the P1-01 row in `docs/status/project-status.md`.
- Stop all servers. Do not merge or push.
- End with a summary for the owner, plus the exact commands to run the site himself from the worktree.

## Owner actions in this task (the agent must not do these)
- **Close apps** if memory is short (step A).
- **Create the first admin user himself** at `http://localhost:3000/admin`, after the report. The agent never creates a real user. Test users exist only inside the isolated test schema.

## Write scope
Allowed:
- `apps/web/**`
- root `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, root `tsconfig*.json`, `eslint.config.*`, `vitest.config.*`
- `.gitignore` (additions only)
- `docs/engineering/local-development.md`
- `docs/reports/P1-01-report.md`
- the P1-01 row of `docs/status/project-status.md`

**Not allowed:** `.githooks/`, `tools/**`, `docs/decisions/**`, `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`. Propose any change to these in the report.

## Acceptance criteria
- **AC1.** Typecheck, lint, test and build all pass. Exact versions are recorded.
- **AC2.** Integration tests 1 to 6 pass against an isolated schema, including the recorded fail-then-pass run for access.
- **AC3.** No file under `(frontend)` imports Payload directly (test). Private records and fields never reach public output (test).
- **AC4.** The host boundary returns 404 for `/admin` and `/api/*` on a non-admin host (unit and smoke tests).
- **AC5.** `/`, `/record` and `/work/[slug]` render seed data with Strata tokens, and work without JavaScript.
- **AC6.** The CSP result is documented honestly (works, or the gap and the fallback).
- **AC7.** Measurements are recorded against the R10 budgets.
- **AC8.** Secrets were never displayed. `git ls-files` contains no `.env*` except `.env.example`, and no media.

## Stop conditions
Stop and report if:
- a peer conflict needs `--force` or `--legacy-peer-deps`, or Payload rejects the installed Next.js version;
- the secrets file is missing (owner step);
- the database is unreachable after 2 attempts (report the error text with the host part only, never credentials);
- free memory falls below 0.5 GB twice during a build;
- anything needs an account, a payment, or a service not listed here;
- a change outside the write scope seems necessary.
