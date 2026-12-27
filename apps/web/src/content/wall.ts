// How the library hangs its projects (ADR-0049): rows of twelve columns, none
// of them composed like the one before. Pure: the page asks, the sheet draws.

export type Hung = { span: number; row: 'flagship' | 'tall' | 'plain' }

const ROWS: readonly (readonly number[])[] = [
  [4, 5, 3],
  [6, 3, 3],
  [4, 4, 4],
  [3, 5, 4],
]
/** What fills a row with fewer than three. */
const SHORT: Record<number, readonly number[]> = { 1: [12], 2: [7, 5] }

/** The width of every plate, in order: the flagships first, then the rest in rows of three. */
export function hang(flagships: number, others: number): Hung[] {
  const large = Array.from({ length: flagships }, (_, index): Hung => ({ span: flagships === 2 ? [7, 5][index] : flagships === 1 ? 12 : 4, row: 'flagship' }))
  const rest = Array.from({ length: others }, (_, index): Hung => {
    const row = Math.floor(index / 3)
    const left = others - row * 3
    return { span: (left >= 3 ? ROWS[row % ROWS.length] : SHORT[left])[index % 3], row: row < 2 ? 'tall' : 'plain' }
  })
  return [...large, ...rest]
}
