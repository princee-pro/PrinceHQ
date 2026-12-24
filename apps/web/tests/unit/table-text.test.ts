import { describe, expect, it } from 'vitest'

import { parseTable, tableErrors } from '@/content/table-text'

describe('tables written as text (ADR-0021)', () => {
  it('reads one row per line, with or without outer bars', () => {
    expect(parseTable('Part | Why\n| Shape | One fault |\n\nScreen | No key')).toEqual({ columns: ['Part', 'Why'], rows: [['Shape', 'One fault'], ['Screen', 'No key']] })
  })

  it('fills a short row, and refuses a long one instead of losing its words', () => {
    expect(parseTable('A | B | C\n1 | 2')?.rows).toEqual([['1', '2', '']])
    expect(parseTable('A | B\n1 | 2 | 3')).toBeNull()
    expect(tableErrors('A | B\n1 | 2 | 3')).toContain('no row longer than the first')
  })

  it('is not a table without a head, a body and two columns', () => {
    for (const value of [null, 7, '', 'A | B', 'A\n1']) expect(parseTable(value)).toBeNull()
  })
})
