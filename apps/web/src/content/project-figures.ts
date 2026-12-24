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
    { label: 'The population', text: 'Every small dot is someone the question is about. Nobody can ask them all.' },
    { label: 'The sample', text: 'The gold points are the few who were asked.' },
    { label: 'The weight', text: 'Each circle is how many others one answer stands for. Ignore the circles, and the loudest group wins.' },
  ],
  'price-gaps': [
    { label: 'What was reported', text: 'Prices as they arrived, week by week.' },
    { label: 'What was not', text: 'Two kinds of silence: the market was closed, or nobody sent the number. They must not be filled in the same way.' },
    { label: 'The one to question', text: 'A jump that may be news, or may be a typing mistake. The system asks before it believes.' },
  ],
  counterfactual: [
    { label: 'The day it changed', text: 'A programme, a price, a rule: something begins here.' },
    { label: 'What happened', text: 'The line everyone can see.' },
    { label: 'What would have happened', text: 'The line nobody can see. Every honest evaluation is an argument about where it runs.' },
    { label: 'The effect', text: 'Only the distance between the two. Not the height of the first.' },
  ],
  'forecast-fan': [
    { label: 'What we know', text: 'Sales up to today, noise included.' },
    { label: 'The best guess', text: 'One line. On its own it promises more than it can keep.' },
    { label: 'The doubt', text: 'The fan opens with time. How much stock to order depends on its width, not on the line in the middle.' },
  ],
  storefront: [
    { label: 'The smallest screen', text: 'One column. If buying works here, it works anywhere, so the design starts here.' },
    { label: 'In between', text: 'The same goods in two columns, in the same order.' },
    { label: 'The desk', text: 'Four columns, and still one catalogue. Follow the gold product across all three.' },
  ],
  'brick-course': [
    { label: 'Draft', text: 'Anyone on the team can add one. Nobody outside can see it.' },
    { label: 'In review', text: 'Someone else reads it. The author cannot approve their own work.' },
    { label: 'Published', text: 'Laid, and visible to customers.' },
    { label: 'The line', text: 'What sits under it is public. Crossing it is a decision, and it is recorded.' },
  ],
  'state-machine': [
    { label: 'The way forward', text: 'A request moves one step at a time, and each step has someone who may take it.' },
    { label: 'The way back', text: 'Sent back for a reason, and the reason stays with it.' },
    { label: 'The shortcut', text: 'It is not discouraged. It does not exist, so nobody has to resist it.' },
  ],
  'cited-claim': [
    { label: 'The claim', text: 'What the model would like to say.' },
    { label: 'Its supports', text: 'Passages that say the same thing, each one open to be read.' },
    { label: 'The missing one', text: 'Nothing holds this end up. The right answer is to say less, or nothing.' },
  ],
  'marked-page': [
    { label: 'The values', text: 'What was read, still marked where it stood on the page.' },
    { label: 'The thread', text: 'Every value keeps the way back to its place. A reviewer clicks once instead of searching.' },
    { label: 'The doubtful one', text: 'Below the threshold, a person looks at it. The system does not guess quietly.' },
  ],
  'odd-cell': [
    { label: 'The good ones', text: 'Almost everything is fine, which is exactly what makes this hard.' },
    { label: 'The odd one', text: 'Rare, and slightly turned. A model can be right almost always and still miss it.' },
    { label: 'The second look', text: 'When the model is unsure, a person decides, and the next model learns from it.' },
  ],
  'two-tongues': [
    { label: 'One language', text: 'A sentence, with the shape its speakers give it.' },
    { label: 'The meaning', text: 'What has to survive the crossing. It is not a word list.' },
    { label: 'The other language', text: 'The same thing, said the way someone there would say it.' },
  ],
  ledger: [
    { label: 'Not public', text: 'Drafts and private records. No page, no search result and no answer can reach them.' },
    { label: 'The line', text: 'Everything a visitor sees has crossed it, one approval at a time.' },
    { label: 'Public', text: 'What was approved. Withdraw it, and it leaves every page within minutes.' },
  ],
  gate: [
    { label: 'What you ask', text: 'By voice, by text, or on a schedule. Every way in leads to the same place.' },
    { label: 'The gate', text: 'Reading and thinking need no permission. Doing does.' },
    { label: 'The action', text: 'It happens only after a yes, and leaves evidence behind.' },
    { label: 'What it learns', text: 'The result goes back into memory, so the next plan starts from it.' },
  ],
  strata: [
    { label: 'What holds', text: 'The layers already built and tested. Everything above rests on them.' },
    { label: 'Where the work is', text: 'The gold layer is the one being laid now.' },
    { label: 'What waits', text: 'Later stages. They stay closed until the one below them has passed its own test.' },
  ],
}
