import { describe, expect, it } from 'vitest'

import { crowd, GRID, shade, walk } from '../../public/enhance/walk-model.js'

// The walker a reader can try is a second, independent writing of the
// experiment behind it (ADR-0051). These shares come from the output of the
// Python program, 500 walkers for each setting, with a floor that does not
// slip. Two programs with different random numbers can only agree within
// chance, so clear cases are compared exactly and close ones with room.

const PYTHON: { near: number; expects: number; explore: number; found: number }[] = [
  { near: 1, expects: 0, explore: 0.1, found: 0 },
  { near: 1, expects: 0, explore: 0.6, found: 0 },
  { near: 1, expects: 0, explore: 0.8, found: 0.45 },
  { near: 1, expects: 0, explore: 0.9, found: 1 },
  { near: 1, expects: 1, explore: 0.2, found: 0.38 },
  { near: 1, expects: 1, explore: 0.4, found: 0.93 },
  { near: 1, expects: 2, explore: 0, found: 1 },
  { near: 5, expects: 4, explore: 0.6, found: 0 },
  { near: 5, expects: 4, explore: 0.8, found: 0.57 },
  { near: 5, expects: 6, explore: 0, found: 1 },
  { near: 5, expects: 0, explore: 1, found: 1 },
]

describe('the walker on the page', () => {
  it.each(PYTHON)('agrees with the experiment: near $near, expects $expects, explores $explore', ({ near, expects, explore, found }) => {
    const mine = crowd({ explore, expects, near, seed: 11 }, 300)
    const room = found === 0 || found === 1 ? 0.01 : 4 * Math.sqrt((found * (1 - found)) / 300 + (found * (1 - found)) / 500)
    expect(Math.abs(mine.found / 300 - found)).toBeLessThanOrEqual(room)
  })

  it('takes the shortest way once it knows it, and stays on the grid', () => {
    const one = walk({ explore: 0, expects: 10, near: 1, seed: 3 })
    expect(one.found).toBe(true)
    expect(one.way).toHaveLength(11)
    for (let i = 1; i < one.way.length; i += 1) {
      const [from, to] = [one.way[i - 1], one.way[i]]
      expect(Math.abs((from % GRID.columns) - (to % GRID.columns)) + Math.abs(Math.floor(from / GRID.columns) - Math.floor(to / GRID.columns))).toBe(1)
    }
  })

  it('gives the same walk for the same seed, and darkens a square with every visit', () => {
    const settings = { explore: 0.3, expects: 1, near: 2, seed: 5 }
    expect(walk(settings)).toEqual(walk(settings))
    expect([shade(0, 100), shade(1, 100), shade(100, 100)]).toEqual([0, 1, 8])
  })
})
