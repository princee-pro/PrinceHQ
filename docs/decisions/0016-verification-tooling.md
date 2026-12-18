# ADR-0016: Verification tooling for the frontend, and where evidence lives

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-17 |
| Decider | Lead architect, from the D0 research (`docs/design/research/D0-summary.md`) and the S1-V review |
| Amends | `docs/tasks/S1-studio-foundation.md` §8 and §9 (licence of axe-core; screenshot location) |

## Requirement
- **Unrepeatable checks.** S1-V had to rebuild its browser checks in temporary files, so nobody can repeat them from the branch.
- **No home for screenshots.** The review's 29 screenshots could not be committed: the folder S1 named, `docs/reports/assets/`, is outside the privacy guard's allow-list.
- **A licence error.** D0 found that S1 named axe-core's licence wrongly: it is MPL-2.0, not MIT.
- **Budget.** The owner's tooling budget is zero.

## Decision
- **Browser checks: Playwright** (`@playwright/test`, Apache-2.0), a development dependency of `apps/web`.
  - It runs the laptop's installed Microsoft Edge (`channel: 'msedge'`), so it downloads no browser.
  - The tests live in `apps/web/tests/browser/` and run against a server that is already running: `pnpm --filter web test:browser`, with `BASE_URL` set.
  - CI does not run them yet, because the site needs a database.
- **Accessibility checks: axe-core** (`@axe-core/playwright` and `axe-core`, MPL-2.0), development only.
  - MPL-2.0 is a file-level copyleft. It places no obligation on PrinceHQ's own code, and nothing from it is shipped to visitors.
  - Every page in a frontend task is checked at 390 and 1440 px. A *serious* or *critical* violation fails the task.
- **Performance:** Lighthouse from Chrome or Edge DevTools, with no package. Three local runs, median recorded, labelled as lab data.
- **Evidence location:** screenshots and other image evidence go in `docs/assets/screenshots/<task-id>/`, which the guard already allows.
  - **Synthetic data only.** No owner photograph and no owner content.
  - **Size limit:** at most 40 files and 8 MB per task.
- **Design skill:** `.agents/skills/princehq-design/` holds the project design skill that D0 outlined. Both agents read it through `AGENTS.md`.
- **Deferred (D0):** Jury, Chrome DevTools MCP, Storybook and Lucide, until a task shows a specific need.
- **Rejected (D0):** public animation runtimes, scroll replacement, clone tooling, competing design-system generators, and paid services.

## Cost
$0. No account, no service, no browser download.

## Reversibility
High. Development dependencies only.
