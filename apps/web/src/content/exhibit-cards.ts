import type { ExhibitName } from './exhibit-names'

/** The question an exhibit helps to answer: how the page that lists them is arranged (S7-D). */
export const EXHIBIT_THEMES = [
  { key: 'numbers', short: 'Numbers', title: 'Can this number be believed?' },
  { key: 'surveys', short: 'Causes', title: 'Was it really because of that?' },
  { key: 'machines', short: 'Machines', title: 'When should a machine stop and ask?' },
  { key: 'steps', short: 'Systems', title: 'What goes wrong between two correct steps?' },
  { key: 'site', short: 'This site', title: 'What does this site do behind the page?' },
] as const
export type ExhibitTheme = (typeof EXHIBIT_THEMES)[number]['key']

// What each exhibit is called and what it teaches, for the page that lists
// them all (S6-C). A test keeps the names equal to the exhibits' own titles.
// `hands` is true when a visitor can change something.

export const EXHIBIT_CARDS: Record<ExhibitName, { title: string; lesson: string; hands: boolean; theme?: ExhibitTheme }> = {
  'axiis-console': { title: 'The AXIIS signal console', lesson: 'What a control surface for a personal AI could show.', hands: false },
  'axiis-architecture': { title: 'The parts of AXIIS', lesson: 'Which part may speak to which, and where the gate stands.', hands: false },
  'fxil-pipeline': { title: 'The research pipeline', lesson: 'Every stage between a price and a conclusion.', hands: false },
  'princehq-ledger': { title: 'The build ledger', lesson: 'How this site was built, in the order it happened.', hands: false },
  'axiis-request': { title: 'Send something through, and be the gate', lesson: 'Where a machine should stop and wait for a person.', hands: true, theme: 'machines' },
  'axiis-models': { title: 'Take the models away', lesson: 'What is left of an AI system when its model is gone.', hands: true, theme: 'machines' },
  'axiis-generations': { title: 'Slide from one to the other', lesson: 'What changes when a program is taken apart on purpose.', hands: true, theme: 'steps' },
  'fxil-fills': { title: 'The price nobody paid', lesson: 'How a good strategy becomes a bad one without changing.', hands: true, theme: 'numbers' },
  'fxil-overfit': { title: 'The best of fifty', lesson: 'Why the best result is often the luckiest one.', hands: true, theme: 'numbers' },
  'fxil-ledger': { title: 'One key, used once', lesson: 'How a record can make cheating visible, even your own.', hands: true, theme: 'numbers' },
  'dhs-weights': { title: 'Who was asked is not who lives there', lesson: 'Why some answers have to count for more people than others.', hands: true, theme: 'surveys' },
  'dhs-decomposition': { title: 'One gap, two honest answers', lesson: 'Why two correct analyses can disagree about a cause.', hands: true, theme: 'surveys' },
  'dhs-timing': { title: 'One table, four stories', lesson: 'Why the order of two events cannot be read from a table.', hands: true, theme: 'surveys' },
  'dhs-gate': { title: 'Four bars in front of one word', lesson: 'What has to be shown before anyone may say “because”.', hands: true, theme: 'surveys' },
  'realmall-last-one': { title: 'The last one on the shelf', lesson: 'Why a mistake that never shows in a test still sells one thing twice.', hands: true, theme: 'steps' },
  'renz-desk': { title: 'Try to publish this page', lesson: 'Why the button is not where a rule should live.', hands: true, theme: 'steps' },
  'princehq-reader': { title: 'Who gets to read this sentence?', lesson: 'How a site can keep a draft secret without saying so.', hands: true, theme: 'site' },
  'princehq-scale': { title: 'Weigh this page', lesson: 'How much a page sends you, measured by your own browser.', hands: true, theme: 'site' },
  'marketpulse-gap': { title: 'Three weeks nobody reported', lesson: 'Why a chart that joins the dots can hide the only news in it.', hands: true, theme: 'numbers' },
  'impactlab-anyway': { title: 'It got better. Because of you?', lesson: 'How to take away what would have happened anyway.', hands: true, theme: 'surveys' },
  'retailsignal-clever': { title: 'How clever should it be?', lesson: 'Why the model that knows the past best is often the worst guide to next week.', hands: true, theme: 'numbers' },
  'flowdesk-message': { title: 'Approved, and nobody knows', lesson: 'What it takes for a message never to get lost.', hands: true, theme: 'steps' },
  'veritylab-silence': { title: 'Say it, or say nothing', lesson: 'What an AI pays for never being wrong.', hands: true, theme: 'machines' },
  'doculens-place': { title: 'Where did this number come from?', lesson: 'Why a value without its place on the page cannot be trusted.', hands: true, theme: 'machines' },
  'visioninspect-light': { title: 'The scratch, or only the shadow?', lesson: 'Why a better question beats a stricter limit.', hands: true, theme: 'machines' },
  'linguabridge-mixed': { title: 'Two languages, one sentence', lesson: 'What a machine should do when it understands half of what you said.', hands: true, theme: 'machines' },
}
