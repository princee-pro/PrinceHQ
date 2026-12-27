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

export type FigurePart = { label: string; text: string; href?: string | null }

/**
 * What each numbered part of a drawing stands for (ADR-0020), in the order of
 * its `data-part` numbers. The site's own words; the owner can write others
 * for a project in the Control Room.
 */
export const FIGURE_PARTS: Record<ProjectFigureKey, FigurePart[]> = {
  'survey-weights': [
    { label: 'The country', text: 'Every column is a group the question is about. Nobody can ask them all.' },
    { label: 'The sample', text: 'The lit columns are the few who were asked.' },
    { label: 'The weight', text: 'Each answer stands for many who were not asked. Forget that, and the easiest people to reach speak for everyone.' },
  ],
  'price-gaps': [
    { label: 'The stalls', text: 'Each one is a price: one thing, in one market, in one week.' },
    { label: 'The empty places', text: 'Two kinds of silence: nothing was on sale, or nobody sent the number. They must not be filled in the same way.' },
    { label: 'The lit one', text: 'A jump that may be news, or may be a typing mistake. The system asks before it believes.' },
  ],
  counterfactual: [
    { label: 'The landing', text: 'A programme, a price, a rule: something begins here.' },
    { label: 'The two stairs', text: 'One is what happened. The other is what would have happened anyway, and nobody can photograph it.' },
    { label: 'The distance', text: 'Only the height between them is the effect. Everything else would have come without it.' },
  ],
  'forecast-fan': [
    { label: 'The row behind', text: 'What was sold, week by week.' },
    { label: 'The row in front', text: 'What the forecast says about the same weeks.' },
    { label: 'The gold caps', text: 'How high the guess is. It has to be better than last week’s number, or it is not worth having.' },
  ],
  storefront: [
    { label: 'The shelves', text: 'Few things, each in a place of its own.' },
    { label: 'The empty niche', text: 'Somebody has just taken the last one. From that moment nobody else can.' },
    { label: 'The lit things', text: 'On their way to one buyer, and only one.' },
  ],
  'brick-course': [
    { label: 'The courses', text: 'Every page is laid from the same few bricks.' },
    { label: 'The newest bricks', text: 'In brass. Each was reviewed before it was laid.' },
    { label: 'The scaffold', text: 'The control room, where the company builds without calling a developer.' },
  ],
  'state-machine': [
    { label: 'The desks', text: 'The places a request can be, and there are no others.' },
    { label: 'The way that is lit', text: 'The move that is allowed next, and who may make it.' },
    { label: 'The other ways', text: 'They exist and were not taken. Nothing falls between two desks in silence.' },
  ],
  'cited-claim': [
    { label: 'The answer', text: 'What the reader sees, sentence by sentence.' },
    { label: 'The threads', text: 'Each sentence holds on to the passage it came from.' },
    { label: 'The sources', text: 'They lie below. A sentence with no thread to them is not said.' },
  ],
  'marked-page': [
    { label: 'The page', text: 'As it was scanned, with everything on it.' },
    { label: 'What was read', text: 'A date, a name, a sum, lifted off the page. Each keeps its place, so anybody can look.' },
    { label: 'The lit value', text: 'The one the system is least sure of. It goes to a person.' },
  ],
  'odd-cell': [
    { label: 'The parts', text: 'A field of them, all meant to be the same.' },
    { label: 'The lamp', text: 'Light changes what a camera believes, so the first question is about the light.' },
    { label: 'The one that differs', text: 'Small enough to miss, which is the reason for looking.' },
  ],
  'two-tongues': [
    { label: 'The two banks', text: 'Kinyarwanda on one side, English on the other.' },
    { label: 'The words', text: 'People carry both across in one sentence.' },
    { label: 'The span', text: 'What the system has to hold: the question, whatever the language.' },
  ],
  ledger: [
    { label: 'The floor above', text: 'What you are reading: open, lit, and made to be walked through.' },
    { label: 'The floor below', text: 'The control room, where every word is written, checked and dated.' },
    { label: 'The stair', text: 'The only way up. Nothing reaches the public floor by another.' },
  ],
  gate: [
    { label: 'What you ask', text: 'By voice, by text or on a schedule. Every way in leads to the same place.' },
    { label: 'The gate', text: 'Reading and thinking need no permission. Doing does.' },
    { label: 'The action', text: 'It happens only after a yes, and leaves evidence behind.' },
  ],
  strata: [
    { label: 'The first rooms', text: 'Where a number comes from, and when it could have been known.' },
    { label: 'The last room', text: 'Every experiment is written down, the failed ones too.' },
    { label: 'The door', text: 'Bricked up. The lab cannot trade.' },
  ],
}
