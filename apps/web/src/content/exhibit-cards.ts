import type { ExhibitName } from './exhibit-names'

// What each exhibit is called and what it teaches, for the page that lists
// them all (S6-C). A test keeps the names equal to the exhibits' own titles.
// `hands` is true when a visitor can change something.

export const EXHIBIT_CARDS: Record<ExhibitName, { title: string; lesson: string; hands: boolean }> = {
  'axiis-console': { title: 'The AXIIS signal console', lesson: 'What a control surface for a personal AI could show.', hands: false },
  'axiis-architecture': { title: 'The parts of AXIIS', lesson: 'Which part may speak to which, and where the gate stands.', hands: false },
  'fxil-pipeline': { title: 'The research pipeline', lesson: 'Every stage between a price and a conclusion.', hands: false },
  'princehq-ledger': { title: 'The build ledger', lesson: 'How this site was built, in the order it happened.', hands: false },
  'axiis-request': { title: 'Send something through, and be the gate', lesson: 'Where a machine should stop and wait for a person.', hands: true },
  'axiis-models': { title: 'Take the models away', lesson: 'What is left of an AI system when its model is gone.', hands: true },
  'axiis-generations': { title: 'Slide from one to the other', lesson: 'What changes when a program is taken apart on purpose.', hands: true },
  'fxil-fills': { title: 'The price nobody paid', lesson: 'How a good strategy becomes a bad one without changing.', hands: true },
  'fxil-overfit': { title: 'The best of fifty', lesson: 'Why the best result is often the luckiest one.', hands: true },
  'fxil-ledger': { title: 'One key, used once', lesson: 'How a record can make cheating visible, even your own.', hands: true },
  'dhs-weights': { title: 'Who was asked is not who lives there', lesson: 'Why some answers have to count for more people than others.', hands: true },
  'dhs-decomposition': { title: 'One gap, two honest answers', lesson: 'Why two correct analyses can disagree about a cause.', hands: true },
  'dhs-timing': { title: 'One table, four stories', lesson: 'Why the order of two events cannot be read from a table.', hands: true },
  'dhs-gate': { title: 'Four bars in front of one word', lesson: 'What has to be shown before anyone may say “because”.', hands: true },
  'realmall-last-one': { title: 'The last one on the shelf', lesson: 'Why a mistake that never shows in a test still sells one thing twice.', hands: true },
  'renz-desk': { title: 'Try to publish this page', lesson: 'Why the button is not where a rule should live.', hands: true },
  'princehq-reader': { title: 'Who gets to read this sentence?', lesson: 'How a site can keep a draft secret without saying so.', hands: true },
  'princehq-scale': { title: 'Weigh this page', lesson: 'How much a page sends you, measured by your own browser.', hands: true },
}
