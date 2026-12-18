# D0 recommendation

Give the next design task one reference, one visitor action and a real browser evidence set. Use the installed Impeccable skill as an optional critique aid. Keep `DESIGN.md` and the fresh-context review as the project's design and acceptance authority.

## Zero-cost shortlist, in order

1. **axe-core, dev only.** Use the S1 allowance after recording the exact release licence. Deque's upstream declares MPL-2.0, while S1 says MIT. Prove the harness detects an unnamed fixture button. Then audit `/` at 390 and 1440 px and record all violations and incomplete items alongside manual keyboard checks.
2. **Playwright, dev only, if repeatable evidence is missing.** Start with the existing browser capability. Add a pinned Chromium runner in an authorized task if capture and regression checks need to be reproducible from the branch. From that task's `apps/web` directory, run `pnpm exec playwright --version`, then its scoped scenario against the synthetic app. Save 390 and 1440 px captures, prove menu/search/focus behavior, and confirm no overflow plus JS-off and reduced-motion fallbacks.
3. **Lighthouse in Chrome DevTools.** Use the bundled panel for a provisional mobile baseline with zero added packages. Run three local navigation audits against the same synthetic build. Record the browser and throttling, median LCP, CLS and TBT, and page transfer sizes. Run these browser passes sequentially on the laptop.

## Defer or reject

Defer Jury, Chrome DevTools MCP and Storybook until the local review lacks a specific capability. Defer Lucide until there is a missing glyph. Pilot Manim first for a commissioned research explainer. Other film, Blender and physics tools need an approved asset brief or Lab scenario. Reject public animation runtimes, scroll replacement, clone tooling, competing design-system generators and paid-provider workflows. The [matrix](resource-matrix.md) carries individual decisions and evidence.

## Project integration and proposed skill

In a later task, link the [reference library](reference-library.md) from [DESIGN.md](../DESIGN.md). Add one project-skill pointer in [AGENTS.md](../../../AGENTS.md). [CLAUDE.md](../../../CLAUDE.md) already imports AGENTS.md. Its only optional addition is the Claude-specific invocation. Keep global agent instructions outside this work.

- `.agents/skills/princehq-design/SKILL.md` — trigger, visitor task, one reference, governing docs, local browser evidence and reviewer handoff.
- `.agents/skills/princehq-design/references/evidence.md` — brief fields, capture index, rubric links, and JS-off, keyboard, reduced-motion, CSP and compressed-byte evidence.

These two files are an outline for the architect. The skill uses existing local guidance and needs no hook, installer or network connector.
