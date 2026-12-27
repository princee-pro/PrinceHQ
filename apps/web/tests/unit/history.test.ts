import { describe, expect, it } from 'vitest'

import { historyErrors, lifeOf, readTurns } from '@/content/history'

// How a project changed (ADR-0046).

describe('the life of a part', () => {
  it('comes, changes and goes', () => {
    expect(lifeOf({ name: 'a', first: 2, last: 4, turns: [3] }, 6)).toEqual(['before', 'new', 'changed', 'there', 'gone', 'after'])
    expect(lifeOf({ name: 'a', first: 1, last: null, turns: [] }, 3)).toEqual(['new', 'there', 'there'])
    // To come is not to change.
    expect(lifeOf({ name: 'a', first: 1, last: 3, turns: [1] }, 3)).toEqual(['new', 'there', 'there'])
  })

  it('reads the steps he typed, and only steps there are', () => {
    expect([readTurns('3, 2 5;3', 5), readTurns('9, x, 0', 5), readTurns(null, 5)]).toEqual([[2, 3, 5], [], []])
  })

  it('says what is wrong with a history', () => {
    const steps = [{}, {}, {}]
    expect(historyErrors(steps, [{ name: 'A', first: 1 }, { name: 'B', first: 2, last: 3 }])).toBe(true)
    expect(historyErrors(steps, null)).toBe(true)
    expect(historyErrors(steps, [{ name: 'A', first: 4 }])).toBe('A has to begin at one of the 3 steps.')
    expect(historyErrors(steps, [{ name: 'A', first: 3, last: 2 }])).toMatch(/^A ends before it begins/)
  })
})
