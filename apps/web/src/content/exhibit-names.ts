// The exhibits a block can show, by key. Plain data for the Control Room: the
// components are in src/exhibits, and a test keeps the two lists equal.

export const EXHIBIT_NAMES = [
  'axiis-console',
  'axiis-architecture',
  'fxil-pipeline',
  'princehq-ledger',
  // ADR-0021: exhibits a visitor can work.
  'axiis-request',
  'axiis-models',
  'axiis-generations',
  'fxil-fills',
  'fxil-overfit',
  'fxil-ledger',
  'dhs-weights',
  'dhs-decomposition',
  'dhs-timing',
  'dhs-gate',
  'realmall-last-one',
  'renz-desk',
  'princehq-reader',
  'princehq-scale',
  // S7-D: one for each design study.
  'marketpulse-gap',
  'impactlab-anyway',
  'retailsignal-clever',
  'flowdesk-message',
  'veritylab-silence',
  'doculens-place',
  'visioninspect-light',
  'linguabridge-mixed',
] as const

export type ExhibitName = (typeof EXHIBIT_NAMES)[number]
