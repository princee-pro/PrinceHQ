import { describe, expect, it } from 'vitest'

import { hang } from '@/content/wall'

describe('the wall of the library (ADR-0049)', () => {
  it('fills every row, whatever the number of projects', () => {
    for (let flagships = 0; flagships <= 3; flagships++)
      for (let others = 0; others <= 20; others++) {
        const wall = hang(flagships, others)
        expect(wall).toHaveLength(flagships + others)
        let filled = 0
        for (const { span } of wall) {
          filled += span
          expect(filled, `${flagships} and ${others}`).toBeLessThanOrEqual(12)
          if (filled === 12) filled = 0
        }
        expect(filled, `${flagships} and ${others}`).toBe(0)
      }
  })

  it('never composes two neighbouring rows alike', () => {
    const rows = hang(0, 12).map(({ span }) => span).join('').match(/.{3}/g) ?? []
    for (let i = 1; i < rows.length; i++) expect(rows[i]).not.toBe(rows[i - 1])
  })
})
