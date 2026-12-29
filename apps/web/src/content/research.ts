// The research section's fixed vocabularies (ADR-0051). A publication says
// what kind of work it is and how far it has got, so that a question is never
// taken for a result, and nothing here is taken for a peer-reviewed paper.

import type { Option } from './options'

export const RESEARCH_KINDS = [
  { value: 'investigation', label: 'Computational investigation' },
  { value: 'experiment', label: 'Reproducible experiment' },
  { value: 'report', label: 'Technical report' },
  { value: 'review', label: 'Literature review' },
  { value: 'article', label: 'Educational article' },
  { value: 'note', label: 'Engineering research note' },
  { value: 'demonstration', label: 'Interactive demonstration' },
  { value: 'working-paper', label: 'Working paper' },
  { value: 'question', label: 'Open question' },
  { value: 'proposal', label: 'Proposed investigation' },
] as const satisfies readonly Option[]
export type ResearchKind = (typeof RESEARCH_KINDS)[number]['value']

/** Kinds that report something that was run or measured. They need data, limits, references and a way to repeat them. */
export const WITH_RESULTS: readonly ResearchKind[] = ['investigation', 'experiment', 'report', 'working-paper']
/** Kinds that have no result yet. */
export const WITHOUT_RESULTS: readonly ResearchKind[] = ['question', 'proposal']

export const RESEARCH_SUBJECTS = [
  { value: 'machine-learning', label: 'Machine learning' },
  { value: 'deep-learning', label: 'Deep learning and neural networks', short: 'Deep learning' },
  { value: 'reinforcement-learning', label: 'Reinforcement learning' },
  { value: 'agentic-ai', label: 'Agentic AI' },
  { value: 'language-models', label: 'Large language models', short: 'Language models' },
  { value: 'evaluation', label: 'Evaluation and reliability', short: 'Evaluation' },
  { value: 'data-science', label: 'Data science' },
  { value: 'statistics', label: 'Statistics' },
  { value: 'causal-inference', label: 'Causal inference' },
  { value: 'computational-methods', label: 'Computational methods' },
  { value: 'quantitative', label: 'Quantitative research' },
  { value: 'software-architecture', label: 'Software architecture', short: 'Architecture' },
  { value: 'distributed-systems', label: 'Distributed systems' },
  { value: 'algorithms', label: 'Algorithms' },
  { value: 'responsible-ai', label: 'Responsible AI' },
] as const satisfies readonly (Option & { short?: string })[]
export type ResearchSubject = (typeof RESEARCH_SUBJECTS)[number]['value']

export const RESEARCH_PROGRESS = [
  { value: 'complete', label: 'Complete' },
  { value: 'ongoing', label: 'In progress' },
  { value: 'proposed', label: 'Proposed, not started' },
] as const satisfies readonly Option[]
export type ResearchProgress = (typeof RESEARCH_PROGRESS)[number]['value']

const filled = (value: unknown): boolean => (Array.isArray(value) ? value.length > 0 : typeof value === 'string' && value.trim() !== '')

/**
 * What is missing before a publication may be read by everyone. Work that
 * reports results must say where its data came from, what it cannot show, how
 * to repeat it and what it rests on; and the owner must have read it.
 */
export function missingForPublication(doc: Record<string, unknown>): string[] {
  const missing: string[] = []
  if (!filled(doc.abstract)) missing.push('an abstract')
  if (WITH_RESULTS.some((kind) => kind === doc.kind)) {
    if (!filled(doc.question)) missing.push('the research question')
    if (!filled(doc.dataSource)) missing.push('where the data comes from')
    if (!filled(doc.limitations)) missing.push('its limitations')
    if (!filled(doc.reproduce)) missing.push('how to repeat it')
    if (!filled(doc.references)) missing.push('references')
  }
  if (doc.reviewed !== true) missing.push('your own reading: tick “I have read it and stand behind it”')
  return missing
}

/** The short way a reference is named in a text: “Kaufman et al., 2012”. */
export function shortReference({ authors, year }: { authors: string; year: number | null }): string {
  const names = authors.split(/;\s*|,\s*(?=[A-Z][a-z]+(?:\s|$))/).filter(Boolean)
  const last = (name: string) => name.replace(/\s+[A-Z.\s-]+$/, '').trim()
  const who = names.length > 2 ? `${last(names[0])} et al.` : names.map(last).join(' and ')
  return year ? `${who}, ${year}` : who
}
