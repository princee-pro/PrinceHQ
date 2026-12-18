# M1: dependency advisories, and plain Publish keeps live visibility (P2-03-V R1)

| Field | Value |
| --- | --- |
| Implementer | Codex |
| Branch / worktree | `task/M1-maintenance` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\M1`, created by the owner's script from `main`, with `apps\web\.env.local` (Neon `dev`) copied |
| Sandbox | `--sandbox workspace-write` with network access (package registry, Neon `dev`) |
| Not allowed | `pnpm build`, `pnpm dev`, `pnpm start` or any browser. Claude Code S1-C1 owns builds and servers on this laptop during this wave. |
| Expected duration | 1.5 to 3 hours. The laptop must stay awake and online. |
| Verification | Claude Code verifies Part B separately in wave 11 (ADR-0012), and runs the build. |

## Rules
- Two commits, one per part:
  - `fix(M1): patch transitive advisories`;
  - `fix(M1): plain Publish keeps live visibility`.
- Do not edit `docs/status/project-status.md`.
- You cannot reach GitHub: the owner pushes your branch.
- End with exactly `TASK COMPLETE: M1` or `TASK STOPPED: M1: <reason>`.

## Part A: the five advisories (pnpm audit, 2026-12-17)

| Package | Path | Advisories | Patched |
| --- | --- | --- | --- |
| happy-dom | @payloadcms/richtext-lexical > @lexical/headless | GHSA-834v-8h66-3h79 (high), GHSA-c8p4-j97h-3vg8 (high) | ≥ 21.0.4 |
| dompurify | @payloadcms/ui > @monaco-editor/react > monaco-editor | GHSA-hrxw-jjj6-2g2j (high), GHSA-qm7q-q8h9-jg8q (moderate) | ≥ 3.5.0 |
| esbuild | @payloadcms/db-postgres > drizzle-kit > @esbuild-kit/core-utils | GHSA-67mh-4wv8-2f99 (moderate, development server only) | ≥ 0.25.0 |

1. **Prefer the upstream fix.** First check whether a newer Payload 3.x patch release (same minor line) already depends on patched versions and passes pnpm's cooling period. If it does, update the `@payloadcms/*` packages and `payload` together to that release.
2. **Otherwise, overrides.** Add scoped `overrides` in `pnpm-workspace.yaml` for the three packages, at the lowest patched versions that pass the cooling period.
3. **Run:** `pnpm install`, `pnpm audit` (record the result), `pnpm typecheck`, `pnpm lint`, `pnpm --filter web test:unit`.
4. **Rich text after a happy-dom change:**
   - find every integration test that converts rich text (`rg -l "lexical|richText|convertLexical" apps/web/tests/integration`);
   - run each one alone with `pnpm --filter web exec vitest run --project integration <file>`.
5. **drizzle-kit after the esbuild change:**
   - run `pnpm --filter web payload migrate:create m1-check` and confirm it generates its files without an error;
   - then delete the generated `m1-check` files (never commit them).

   Never apply a migration to `dev`.
6. **If an override breaks something,** remove only that override. Record the failure, and why the advisory does not reach the public site (development-only tool, or admin-only, authenticated code path), for the architect to decide.

## Part B: P2-03-V finding R1 (from `docs/reports/reviews/P2-03-V-review.md`)
Plain **Publish** of an already-published record must keep the **live** visibility. Today it can carry a different draft visibility into the live record: a private live record with a public draft becomes public.

In `apps/web/src/admin/review.ts`:
- **Plain Publish of an already-published record:** read the live document's visibility as the authenticated user, with `overrideAccess: false` and `draft: false`. Write it explicitly in the same update that publishes.
- **First publication:** keep the draft's visibility (today's behaviour).
- **`publish-public`:** still the only path that promotes to public.
- **If the live version cannot be read,** refuse that item with a fixed error code. The rest of the batch continues.

In `apps/web/tests/integration/review.int.test.ts`, add:
- a private live record with a public draft → plain Publish → it stays private, and an anonymous read finds nothing;
- a public live record with a private draft → plain Publish → it stays public;
- first publication of a private draft → private;
- `publish-public` of a private draft → public.

Run `pnpm --filter web exec vitest run --project integration tests/integration/review.int.test.ts` and record the result.

## Report
`docs/reports/M1-report.md`, containing:
- what changed;
- every command, with its real result;
- `pnpm audit` before and after;
- any advisory left open, with the reason.

Commit, then end with `TASK COMPLETE: M1`.
