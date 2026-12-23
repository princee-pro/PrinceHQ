import type { Option } from './options'

// The line drawings of the project library (ADR-0019). Each one draws the
// idea its project turns on. Plain data: the drawings themselves are in
// src/components/projects/ProjectFigure.tsx.

export const PROJECT_FIGURES = [
  { value: 'survey-weights', label: 'Survey weights: a few people stand for many' },
  { value: 'price-gaps', label: 'Price gaps: one series, with the missing weeks left missing' },
  { value: 'counterfactual', label: 'Counterfactual: what happened, and what would have' },
  { value: 'forecast-fan', label: 'Forecast fan: the further ahead, the wider the doubt' },
  { value: 'storefront', label: 'Storefront: one catalogue at three widths' },
  { value: 'brick-course', label: 'Brick course: draft, review, publish, laid one on another' },
  { value: 'state-machine', label: 'State machine: only some moves are allowed' },
  { value: 'cited-claim', label: 'Cited claim: a statement held up by its sources' },
  { value: 'marked-page', label: 'Marked page: every value keeps the place it came from' },
  { value: 'odd-cell', label: 'Odd cell: one part among many is not like the rest' },
  { value: 'two-tongues', label: 'Two tongues: one meaning, reached from two languages' },
  { value: 'ledger', label: 'Ledger: nothing appears until it is approved' },
  { value: 'gate', label: 'Gate: every action waits for a yes' },
  { value: 'strata', label: 'Strata: each stage rests on the one below' },
] as const satisfies readonly Option[]

export type ProjectFigureKey = (typeof PROJECT_FIGURES)[number]['value']

export const isProjectFigure = (value: unknown): value is ProjectFigureKey => PROJECT_FIGURES.some((figure) => figure.value === value)
