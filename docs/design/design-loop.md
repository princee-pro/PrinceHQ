# Design review loop and acceptance rubric

Applies to every frontend task under `DESIGN.md`. The aim is independent, evidence-based critique, with a bounded number of rounds.

## 1. The loop

1. **The implementer:**
   - builds the slice;
   - captures the evidence set (DESIGN.md §10);
   - scores itself against the rubric below, with one line of evidence per criterion.
2. **A fresh-context reviewer** scores the same evidence independently and inspects the running page. This is a separate agent session that has not seen the implementation conversation, normally Codex in a `-V` task. The reviewer:
   - receives the brief, DESIGN.md, this file and the screenshots;
   - does not receive the implementer's self-scores until its own are written.
3. **The architect** reconciles the two scorecards and decides:
   - accept;
   - correct (a `-C` task listing only the failed criteria);
   - escalate to the owner, for taste decisions that the rubric cannot settle.
4. **Iteration limit.** At most three correction rounds per slice. After the third, the architect either accepts it with recorded known limitations or re-plans the slice.

## 2. Critics

The reviewer answers as each critic in turn and cites screenshots or code for every finding:

| Critic | Asks |
| --- | --- |
| Composition | Hierarchy, rhythm, grid discipline, whitespace, alternation of surfaces |
| Typography | Scale steps, measure, the single serif accent, mono metadata, orphans and wrapping |
| Motion | Tokens used, purpose, interruptibility, reduced-motion behaviour, no jank |
| Originality | Does it look made for Prince, or generated? Generic slogans, AI tropes, template patterns |
| Usability | Clear actions, working destinations, search, menus, empty states |
| Mobile | 320 and 390 px: legibility, targets, crop of the hero, menu |
| Accessibility | Keyboard path, focus, contrast as measured, semantics, axe results |
| Performance | Weight of the hero image, enhancement JavaScript, layout shifts, long tasks |
| Engineering | Tokens only, components reused, no inline script, privacy boundary untouched, tests |
| Honesty | No invented facts, labelled illustrations, no fake telemetry or metrics |

## 3. Scoring

Each critic scores 0 to 4:

| Score | Meaning |
| --- | --- |
| 0 | Broken |
| 1 | Below the standard |
| 2 | Acceptable but generic |
| 3 | Meets the standard |
| 4 | Distinctive and exemplary |

**Acceptance:**
- no critical failure;
- every critic scores at least 3;
- composition and originality average at least 3.5.

## 4. Critical failures

Each one blocks acceptance, whatever the scores:

- private data, a draft or a secret on a public page, in a public response or in the repository;
- an invented fact about the owner, a metric without a source, or a chart that reads as financial performance;
- a feature that does not work without JavaScript and has no fallback;
- an inline script, or a weakened CSP;
- a keyboard trap, an invisible focus, or text below 4.5:1 (3:1 for large text);
- horizontal overflow at any width from 320 to 1920 px;
- motion that ignores `prefers-reduced-motion`;
- a broken link, a link to `#`, or a control that does nothing;
- a failing typecheck, lint, test or build.

## 5. Report format

Add a `## Design review` section to the task report or review with:
- the scorecard table (critic, score, evidence);
- the critical-failure checklist;
- the screenshot index (file, viewport, state);
- the deviations from DESIGN.md, with reasons.
