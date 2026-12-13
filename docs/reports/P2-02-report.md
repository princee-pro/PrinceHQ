# P2-02 Flagship exhibits report

| Field | Value |
| --- | --- |
| Agent | Codex (GPT-6) |
| Phase | T2, Experience |
| Date | 2026-12-13 |
| Starting state | Clean `task/P2-02-exhibits` at `63bc4e653ad144234caaa5ec9f16d6b2ea19446d` |
| Ending state | `task/P2-02-exhibits`, in the commit containing this report |
| Overall status | Implemented, pending lead architect review under ADR-0012 |

## Summary

- **AXIIS Signal Console** presents a labelled vitrine with seven panels. The overview shows illustrative module states. The actions and approvals panels use example records, and the governance panel presents the rule register. Fragment links and CSS `:target` select panels, and the panel transition follows the visitor’s motion preference.
- **AXIIS architecture** shows four layers in a server-rendered SVG. An external action follows the approval gate and the Integration Layer. A native disclosure lists every displayed node and directed connection.
- **FX Intelligence Lab** presents stages A–G as an expandable stratigraphic column. Each stage pairs its research scope with its status. The adjoining evaluation panel covers provenance, point-in-time correctness, protected test data and evaluation with every published figure.
- **PrinceHQ build ledger** shows the baseline phases side by side and traces the review process from the owner’s direction through the owner’s merge. It records the baseline decisions, privacy guard and application stack.
- The server-only registry exports `getExhibit` and `EXHIBIT_KEYS`. Each exhibit keeps its display copy and structure in its own `data.ts` and uses a CSS Module.

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| Four registry keys render independently | Met | Static render tests cover all four keys and the `null` result for unknown keys. |
| CSS and native HTML provide interaction without client JavaScript | Met | The browser preview exercised console navigation and both kinds of disclosure using the keyboard at three viewport widths. |
| Every SVG has a title and text alternative | Met | The tests check the SVG title and associated description. The architecture disclosure is generated from the same nodes and connections as the SVG. |
| The required reconstruction label appears on the console | Met | A literal text assertion checks the label. |
| Rendered output excludes the forbidden strings | Met | Every exhibit is checked against the full list from the handoff. |
| TypeScript passes with no emit | Met | `pnpm --filter web exec tsc --noEmit --incremental false` exited 0. |

## Commands and output

The shell commands below ran from the `P2-02` worktree root, except for the preview fixture render, which ran from `P2-02/apps/web`. The install preceded the test and typecheck commands. The independent checks could run concurrently.

| Command | Observed result |
| --- | --- |
| `git status --short --branch` and `git rev-parse HEAD` | Branch `task/P2-02-exhibits`, baseline `63bc4e653ad144234caaa5ec9f16d6b2ea19446d`. The initial worktree was clean. |
| `pnpm install --frozen-lockfile` | Exit 0. `Packages: +673 (100% reused)`. `Done in 1m 19.6s using pnpm v12.29.0`. |
| `pnpm --filter web exec vitest run --no-cache src/exhibits` | Exit 1. `No test files found, exiting with code 1`. The application config only discovers `tests/unit` and `tests/integration`. |
| `pnpm --filter web exec vitest run --config src/exhibits/vitest.config.mts --no-cache src/exhibits` | Exit 0 on the completed change. `Test Files  1 passed (1)` and `Tests  12 passed (12)`. |
| `pnpm --filter web exec tsc --noEmit --incremental false` | Exit 0 with no diagnostics. Incremental output was disabled for the scope of the task. |
| `pnpm --filter web exec eslint src/exhibits` | Exit 0 with no diagnostics after removing the forced tab stop and redundant list roles flagged on the first run. |
| `git diff --check` | Exit 0 with no output on the tracked worktree comparison. |

The scoped Vitest run also confirmed that the feature tests failed while their respective registry entries were missing. After implementation, the suite produced:

```text
 Test Files  1 passed (1)
      Tests  12 passed (12)
```

For the preview, an in-memory `node -` script transpiled the TSX, rendered it with `renderToStaticMarkup` and paired each exhibit with its stylesheet and the global tokens. Playwright loaded the resulting fixtures in a browser context with page JavaScript disabled and reduced motion enabled. The preview checked that pages fit the viewport, verified which console panel was visible after keyboard navigation, opened all seven FXIL disclosures and the complete architecture text alternative, and checked that both ledger phases shared a row.

```text
Passed 12 static preview cases at widths 375, 768 and 1440 with JavaScript disabled and reduced motion.
```

## Files

- `apps/web/src/exhibits/index.ts` contains the registry.
- `apps/web/src/exhibits/{axiis-console,axiis-architecture,fxil-pipeline,princehq-ledger}/` contains the four components, CSS Modules and data files.
- `apps/web/src/exhibits/__tests__/exhibits.test.tsx` and `apps/web/src/exhibits/vitest.config.mts` contain the exhibit tests and their scoped configuration.
- `docs/reports/P2-02-report.md` is this report.

## Decisions and deviations

- The console starts on Overview. Fragment identifiers are unique per rendered instance so multiple consoles can coexist on one page.
- Console states, request examples and action risk tiers are illustrative. The architecture routes the diagram’s approval decision to persistence for recordkeeping and routes external action through the Integration Layer.
- The ledger’s decision count and task ranges describe the integration baseline. The team description follows the public brief.
- The original Vitest invocation needed the exhibit-local configuration because the existing include patterns exclude the assigned test location. The scoped config uses the app’s existing test stub for the server-only marker.

## Security and privacy

The exhibit content uses the approved public cut and illustrative AXIIS entries. The output scan covers the exact forbidden terms supplied in the handoff. The browser fixtures used the static exhibit content and styles.

## Unverified

Next.js route integration, production styling and CSP headers, cross-browser and screen-reader regression, and visual screenshot comparison remain Unverified. The browser evidence covers isolated static fixtures.

## Review

The lead architect can review the four registry entries, the AXIIS disclosure and illustrated gate, and the status wording in the FXIL column directly in the task diff.
