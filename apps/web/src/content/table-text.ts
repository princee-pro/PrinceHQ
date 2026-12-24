// Tables written as plain text (ADR-0021): one row per line, cells separated
// by |. Easy to type in the Control Room, and one column in the database.

export type TextTable = { columns: string[]; rows: string[][] }

const cells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim())

export function parseTable(value: unknown): TextTable | null {
  if (typeof value !== 'string') return null
  const [head, ...body] = value.split('\n').filter((line) => line.trim() !== '').map(cells)
  if (!head || head.length < 2 || body.length === 0) return null
  // A short row is filled up; a long one would lose words, so it is refused.
  if (body.some((row) => row.length > head.length)) return null
  return { columns: head, rows: body.map((row) => [...row, ...Array<string>(head.length - row.length).fill('')]) }
}

/** What is wrong with a table's text, or null. */
export function tableErrors(value: unknown): string | null {
  return parseTable(value) ? null : 'Write at least two lines, each with cells separated by |, and no row longer than the first.'
}
