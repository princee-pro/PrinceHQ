import { describe, expect, it } from 'vitest'

import { decompose, EDGE, luckyBest, quantile, runningTotal, sharpe, strategies, survey, TOWN_TRUTH, trades, TRADES, WEEKS } from '../../public/enhance/models.js'

// The exhibits teach with these numbers, so the numbers have to be right.

describe('the mathematics of the exhibits (ADR-0021)', () => {
  it('quantiles match the known values of the normal distribution', () => {
    expect(quantile(0.5)).toBeCloseTo(0, 6)
    expect(quantile(0.975)).toBeCloseTo(1.959964, 5)
    expect(quantile(0.01)).toBeCloseTo(-2.326348, 5)
  })

  it('weights bring any sample back to the truth, and cost precision', () => {
    expect(TOWN_TRUTH).toBeCloseTo(0.24)
    // A sample in the town's own proportions needs no weights.
    expect(survey(30).raw).toBeCloseTo(TOWN_TRUTH)
    expect(survey(30).worth).toBeCloseTo(100)
    expect(survey(80).raw).toBeCloseTo(0.14)
    expect(survey(80).weighted).toBeCloseTo(TOWN_TRUTH)
    expect(survey(80).worth).toBeLessThan(50)
    expect(survey(80).half.weighted).toBeGreaterThan(survey(30).half.weighted)
    // Everyone asked stands for someone: the weights add up to the town.
    const { weights } = survey(60)
    expect(60 * weights.centre + 40 * weights.around).toBeCloseTo(1000)
  })

  it('splits a gap in two parts that always add up, and differ by reference', () => {
    const [first, second] = [decompose('first'), decompose('second')]
    expect(first.before).toBeCloseTo(0.16)
    expect(first.after).toBeCloseTo(0.24)
    for (const split of [first, second]) expect(split.composition + split.remaining).toBeCloseTo(split.gap)
    expect(first.composition).toBeCloseTo(0.04)
    expect(second.composition).toBeCloseTo(0.048)
  })

  it('the trades have exactly the edge the text names, and a cost takes it away', () => {
    const profits = trades()
    expect(profits).toHaveLength(TRADES)
    expect(runningTotal(profits).at(-1)).toBeCloseTo(TRADES * EDGE)
    expect(runningTotal(profits, 1.2).at(-1)).toBeCloseTo(TRADES * (EDGE - 1.2))
  })

  it('strategies without skill look skilled when there are enough of them', () => {
    // The formula against the thing itself: the average best of fifty, over 300 draws.
    let sum = 0
    let kept = 0
    for (let seed = 1; seed <= 300; seed += 1) {
      const all = strategies(50, seed)
      const best = all.map((returns) => ({ shown: sharpe(returns.slice(0, WEEKS.shown)), kept: sharpe(returns.slice(WEEKS.shown)) })).sort((a, b) => b.shown - a.shown)[0]
      sum += best.shown
      kept += best.kept
    }
    expect(sum / 300).toBeGreaterThan(luckyBest(50) * 0.93)
    expect(sum / 300).toBeLessThan(luckyBest(50) * 1.07)
    // On the weeks set aside, the same winners are worth nothing on average.
    expect(Math.abs(kept / 300)).toBeLessThan(0.25)
    expect(luckyBest(200)).toBeGreaterThan(luckyBest(50))
  })
})
