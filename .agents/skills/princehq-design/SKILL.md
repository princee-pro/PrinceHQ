---
name: princehq-design
description: Use for any PrinceHQ frontend or visual task (pages, components, motion, the homepage, showcases), before writing code and before reporting.
---

# PrinceHQ design

## Before you start
1. Read `docs/design/DESIGN.md` (binding), `docs/design/design-loop.md` (rubric) and your task file.
2. Name, in your first commit message or report:
   - the one visitor action the screen must make easy;
   - the one reference from `docs/design/research/reference-library.md` that you are learning from (a principle, never an asset).
3. Check the gap matrix (`docs/design/gap-matrix.md`) for what belongs to this wave and what does not.

## While you build
- **Tokens only.** No raw colours, spacing or durations.
- **Server HTML first.** Behaviour comes only from `apps/web/public/enhance/`, never inline. Every feature works with JavaScript off.
- **Content.** Real content structure, synthetic values. No invented owner facts, and no metric without a source.
- **Previews.** On the homepage, a project is shown by a compact preview, never by its full exhibit (DESIGN.md §3.1).

## Evidence before you report
Follow `references/evidence.md`. Then self-score with the rubric, honestly. A critical failure means the task is not done.
