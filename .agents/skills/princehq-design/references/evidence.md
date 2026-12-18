# Evidence set for a PrinceHQ frontend task

All screenshots: `docs/assets/screenshots/<task-id>/`, PNG or WebP, synthetic data only, at most 40 files and 8 MB (ADR-0016).

| Evidence | How |
| --- | --- |
| Viewports | 320 × 720, 390 × 844, 768 × 1024, 1440 × 900 and 1920 × 1080; top and below the fold. Playwright with `channel: 'msedge'`. |
| States | Menu open (desktop and mobile), search open with results, empty state, keyboard focus visible, reduced motion, JavaScript disabled |
| Accessibility | `@axe-core/playwright` on every changed page at 390 and 1440 px. Zero serious or critical violations. List every "incomplete" item with your manual judgement. |
| Keyboard | Tab order through the header, menus, search, main actions and back-to-top. Escape closes and focus returns. |
| Overflow | Document scroll width ≤ viewport width at 320, 390, 768, 1440 and 1920 px, and no horizontal scrolling inside any homepage panel |
| CSP | The response CSP header is unchanged. No authored inline script. `/enhance/index.js` loads. |
| Weight | `/enhance/index.js` compressed size; hero image bytes per variant |
| Performance | Lighthouse in DevTools: three runs, median LCP, CLS and TBT, labelled "lab" |
| Gates | typecheck, lint, unit, integration, build, smoke, browser tests, each with its real exit code and summary line |

Report: a screenshot index table (file, viewport, state), the rubric scorecard and the critical-failure checklist (design-loop.md).
