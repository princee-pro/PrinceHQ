// How a project changed (ADR-0046): its steps in order, and the life of each
// part of it across them. Pure: the page, the search and the tests share it.

export type HistoryStep = { name: string; was: string; changed: string | null }
/** `first`: the step it came with. `last`: the last one it was part of. `turns`: the steps at which it changed. Counted from one. */
export type HistoryPart = { name: string; first: number; last: number | null; turns: number[] }
export type Mark = 'before' | 'new' | 'there' | 'changed' | 'gone' | 'after'

export const MARK_WORDS: Record<Mark, string> = { before: 'not there yet', new: 'new', there: 'there', changed: 'changed', gone: 'taken out', after: 'no longer there' }

/** "2, 4" as steps. Anything that is not a step of this history is left out. */
export const readTurns = (value: unknown, steps: number): number[] =>
  typeof value === 'string' ? [...new Set(value.split(/[\s,;]+/).map(Number).filter((step) => Number.isInteger(step) && step >= 1 && step <= steps))].sort((a, b) => a - b) : []

/** One mark for each step: when a part came, when it changed, when it went. */
export function lifeOf({ first, last, turns }: HistoryPart, steps: number): Mark[] {
  return Array.from({ length: steps }, (_, index): Mark => {
    const step = index + 1
    if (step < first) return 'before'
    if (last !== null && step > last) return step === last + 1 ? 'gone' : 'after'
    if (step === first) return 'new'
    return turns.includes(step) ? 'changed' : 'there'
  })
}

/** What is wrong with a history, in words, or true. */
export function historyErrors(steps: unknown, parts: unknown): string | true {
  const count = Array.isArray(steps) ? steps.length : 0
  for (const row of Array.isArray(parts) ? (parts as Record<string, unknown>[]) : []) {
    const name = typeof row?.name === 'string' && row.name ? row.name : 'A part'
    const [first, last] = [row?.first, row?.last ?? null]
    if (!Number.isInteger(first) || (first as number) < 1 || (first as number) > count) return `${name} has to begin at one of the ${count} steps.`
    if (last !== null && (!Number.isInteger(last) || (last as number) < (first as number) || (last as number) > count)) return `${name} ends before it begins, or after the last step.`
  }
  return true
}
