# S1-C1: correct S1, and complete its tests, evidence and report

| Field | Value |
| --- | --- |
| Phase | T2, Experience: wave S1 (ADR-0015), correction round 1 of at most 3 (design-loop.md §1) |
| Implementer | Claude Code |
| Review | Codex re-verifies in S1-C1-V (wave 11). The architect reviews the pull request. |
| Branch / worktree | `task/S1-C1` in `C:\Users\princ\source\repos\PrinceHQ\worktrees\S1-C1`. The owner's script created it from `task/S1-V` (S1's commits plus the S1-V review), merged `main` into it, and copied `apps\web\.env.local` (Neon `dev`). |
| Heavy | Yes. **You are the only agent that builds, serves or runs browsers.** Port **3100**. |
| Expected duration | 4 to 6 hours. The laptop must stay awake and online. |
| Runs alongside | Codex M1 in `worktrees\M1`: installs, typecheck, lint, unit tests and two targeted integration files, but no build and no server. |

## Read first
1. `docs/reports/reviews/S1-V-review.md`: every finding, F1 to F7.
2. `docs/design/DESIGN.md`, especially the new §3.1 to §3.3; `docs/design/design-loop.md`.
3. `.agents/skills/princehq-design/SKILL.md` and `references/evidence.md`; ADR-0016.
4. `docs/tasks/S1-studio-foundation.md`. Everything in it still applies, except where this file changes it.
5. The S1-V "before" screenshots, which are synthetic: `C:\Users\princ\source\repos\PrinceHQ\platform\.scratch\reports\S1-V\`.

## Working rules (new; they apply from your first minute)
- **Push after every commit.**
  - At your first commit, run `git push -u origin task/S1-C1`, then `gh pr create --base main --draft --title "S1: Strata / Studio foundation and homepage (S1, S1-V, S1-C1)" --body "Implements docs/tasks/S1-studio-foundation.md and docs/tasks/S1-C1-studio-corrections.md. Review: docs/reports/reviews/S1-V-review.md. Report: docs/reports/S1-report.md (in progress)."`
  - After every later commit, run `git push`.
- **Commit in small milestones**, one per part below at least.
- **Do not edit** `docs/status/project-status.md`.
- **If your session must end early:** push a partial `docs/reports/S1-report.md` marked **Partial**, listing what is done and what is not, then end with `TASK STOPPED: S1-C1: <reason>`.
- **When everything is done and pushed,** end with exactly `TASK COMPLETE: S1-C1`.

## Part A: a database the build can use
S1-V's build failed with `relation "home" does not exist`: the Neon `dev` branch never received S1's schema. From the worktree root, one step after another:
1. `pnpm install --frozen-lockfile`
2. `$env:PORT = 3100; pnpm dev`. When it prints Ready, open `http://localhost:3100/` once. In development mode, Payload updates the `dev` database's schema when it starts; this is how earlier waves did it. Then stop the server with Ctrl+C.
3. `pnpm seed`
4. `pnpm build`

**Do not run `payload migrate` against `dev`.** That database has been updated in development mode, so Payload would stop and ask a question. Migrations are for the production database (P1-04).

Record the real output of each step. If `pnpm dev` asks to accept data loss, answer **no**, stop, and report the exact text.

## Part B: the S1-V findings (fix every one)
| # | Required result |
| --- | --- |
| F1 | **Search freshness (ADR-0008 R3).**<br>• `/search-index.json` is built from currently eligible records on every request, with `Cache-Control: no-store`.<br>• The palette fetches it again on every open; one request at a time, and the previous results stay visible while it loads.<br>• Integration regression: index contains the record → withdraw it → the next response excludes it. |
| F2 | **Media containment on the real filesystem.**<br>• Resolve the media root and the file with `fs.realpath`.<br>• Refuse anything whose real path is outside the real root.<br>• Refuse symbolic links (`lstat`).<br>• Unit regression: a link inside a temporary media root that points outside it → 404. Skip it on Windows only if creating links needs privileges, and say so. |
| F3 | **The missing tests.** Commit the tests that S1 §8 required:<br>• the media eligibility matrix (S1-V's isolated checks are the model);<br>• the `getHome()` projection;<br>• search eligibility;<br>• the browser flows in Part D. |
| F4 | **Mobile menu.**<br>• Cause: the frosted header's `backdrop-filter` makes it the containing block of the "fixed" panel, so the panel measured 129 px.<br>• Render the panel outside the filtered element, sized to the viewport below the header (`100dvh` minus the header), scrolling within itself.<br>• Every destination is reachable at 320 and 390 px, with and without JavaScript. |
| F5 | **AXIIS diagram region.** On the project page, the scrolling diagram region gets:<br>• `tabindex="0"`;<br>• `role="region"`;<br>• an accessible name;<br>• a visible focus ring.<br>On the homepage the problem disappears with the preview (Part C). |
| F6 | **Search control.**<br>• Its accessible name contains its visible label: take the `Ctrl K` hint out of the label with `aria-hidden` and use `aria-keyshortcuts`.<br>• Its target is at least 44 × 44 px at every width.<br>• The palette's fallback link is at least 44 px high. |
| F7 | Composition: Part C. |

## Part C: design corrections (DESIGN.md §3.1 to §3.3)
1. **Showcases.**
   - Build `AxiisPreview` and `FxilPreview` as compact, purpose-made server components in `apps/web/src/components/studio/previews/`, from the facts already in the exhibits:
     - AXIIS: its layers and module names, with the approval gate marked;
     - FXIL: the stage letters, names and statuses.
   - Each preview is labelled "Illustration", fixed in proportion, at most 560 px high on desktop, with no inner scrolling.
   - The copy column comes first, top-aligned: number, metadata, title, summary, two or three facts, and the action.
   - The title and the action are visible together at 1440 × 900 without scrolling inside the panel.
   - The full exhibits stay on `/work/[slug]`.
2. **Surfaces.** Use the §3.2 sequence. The paper surface appears by the third section.
3. **Header name.**
   - The name never wraps.
   - Below 420 px, show the mark and the short name only (`PrinceHQ`).
4. **Hero stand-in.** Make the synthetic abstract stand-in visible enough to judge the composition, within the contrast rule in DESIGN.md §2.2. The real portrait arrives only through the owner's admin.

## Part D: tests and evidence (ADR-0016)
- **Dev dependencies.** Add `@playwright/test`, `@axe-core/playwright` and `axe-core` to `apps/web`, at versions that pass pnpm's cooling period. Record each version and licence: Apache-2.0, MPL-2.0, MPL-2.0.
- **Browser tests.** Create `apps/web/playwright.config.ts` with `channel: 'msedge'` and `BASE_URL`, and a script `test:browser`. Put the tests in `apps/web/tests/browser/`:
  - header, menus and the mobile menu: every destination reachable at 320 and 390 px;
  - the palette: Ctrl+K, typing, arrows, Enter, Escape, focus return, and a reopen that refetches;
  - back-to-top;
  - reduced motion: no transform runs;
  - JavaScript disabled: the native menu, search to `/ask`, the footer anchor;
  - no horizontal overflow at 320, 390, 768, 1440 and 1920 px, and none inside homepage panels;
  - axe on `/` and `/work` at 390 and 1440 px, with **zero serious or critical violations**.
- **Smoke test.**
  - Make `apps/web/scripts/smoke-test.ps1` run under Windows PowerShell 5.1 (no `??`), with `powershell -ExecutionPolicy Bypass -File`.
  - Accept `/admin/create-first-user` as a correct anonymous redirect when no user exists.
  - Add the S1 checks from S1 §8.
- **Gates,** one after another, with the server on port 3100 when needed:
  - typecheck, lint;
  - `pnpm test`: unit and integration. Report any test that fails on a dropped database connection, and its isolated rerun, exactly as S1-V did.
  - build;
  - start, then the smoke test, then `test:browser`.
- **Screenshots:** `docs/assets/screenshots/S1-C1/`, the evidence set (`references/evidence.md`). Add before-and-after pairs of the showcases at 1440 and 390 px, using the S1-V images from `.scratch\reports\S1-V\` as "before". At most 40 files and 8 MB in total.
- **Lighthouse:** from Edge DevTools, mobile, three runs on `/`. Record the median, labelled lab.

## Part E: the report
Write `docs/reports/S1-report.md`, covering S1 and S1-C1 together, since S1 never wrote one. It contains:
- the gates, with their real output;
- the measured sizes;
- one row per S1-V finding: fix, evidence and test;
- deviations from DESIGN.md;
- the `## Design review` section: self-scores for every critic, the critical-failure checklist and the screenshot index.

Then `git push` and end with `TASK COMPLETE: S1-C1`.

## Stop conditions
- `pnpm dev` asks to accept data loss while updating the schema.
- A fix would need a runtime dependency, an inline script or a CSP change.
- Any route would expose a draft, a private record or unreferenced media.
- Free memory falls below 0.5 GB twice during a build.
