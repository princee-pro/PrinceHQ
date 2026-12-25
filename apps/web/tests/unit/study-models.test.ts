import { describe, expect, it } from 'vitest'

import { ANSWERS, answers, answersSays, cutLine, decide, effect, effectSays, fieldSays, forecast, forecastSays, gapSays, highest, inspect, joined, PLATE, plateSays, PRICES, readField, RECEIPT, SAID, SALES, sales, understand, wordsSay } from '../../public/enhance/study-models.js'

// The exhibits of the design studies teach with these numbers and sentences
// (S7-D), so every sentence has to be true of the state it is said about.

describe('MarketPulse: a gap in the prices', () => {
  it('a line across the gap stays between its two ends, whatever happened', () => {
    const ends = [PRICES.reported[PRICES.from - 1], PRICES.reported[PRICES.to]] as number[]
    for (const price of joined()) {
      expect(price).toBeGreaterThan(Math.min(...ends))
      expect(price).toBeLessThan(Math.max(...ends))
    }
  })
  it('names the highest price as reported and as it was', () => {
    expect(highest(3)).toEqual({ seen: 455, real: 880 })
    expect(highest(2)).toEqual({ seen: 455, real: 455 })
    expect(gapSays(3, 1)).toContain('It was 880')
    for (const cause of [1, 2, 3] as const) for (const way of [1, 2, 3]) expect(gapSays(cause, way).length).toBeGreaterThan(40)
  })
})

describe('ImpactLab: what would have happened anyway', () => {
  it('takes away what the others gained by themselves', () => {
    expect(effect(7, false)).toEqual({ naive: 12, difference: 5, expected: 47, trusted: true })
    expect(effectSays(7, false)).toContain('so 5 are left. More than half')
    expect(effectSays(11, false)).toContain('so 1 is left')
    expect(effectSays(12, false)).toContain('nothing at all')
  })
  it('does not offer a number it would not use', () => {
    expect(effect(5, true).trusted).toBe(false)
    expect(effectSays(5, true)).toContain('I would not use it')
  })
})

describe('RetailSignal: how clever', () => {
  it('draws a line only as far as the picture goes', () => {
    const frame = { x: (index: number) => index * 10, y: (value: number) => value, top: 0, bottom: 100 }
    expect(cutLine([50, 60], frame)).toBe('M0.0 50.0L10.0 60.0')
    // Leaves at the top, half way, and comes back.
    expect(cutLine([50, -50, 50], frame)).toBe('M0.0 50.0L5.0 0.0M15.0 0.0L20.0 50.0')
    expect(cutLine([-10, -20], frame)).toBe('')
  })
  it('fits a flat line to the average of what it saw', () => {
    const seen = sales().slice(0, SALES.learned)
    expect(forecast(1).model[0]).toBeCloseTo(seen.reduce((sum, value) => sum + value, 0) / seen.length, 4)
  })
  it('knows the past better with every part, and the future only for a while', () => {
    const all = Array.from({ length: SALES.most }, (_, index) => forecast(index + 1))
    for (let index = 1; index < all.length; index += 1) expect(all[index].learned).toBeLessThan(all[index - 1].learned + 0.35)
    expect(all[SALES.most - 1].learned).toBeLessThan(all[0].learned / 2)
    const best = all.reduce((found, item, index) => (item.later < all[found].later ? index : found), 0)
    expect(best).toBeGreaterThan(0)
    expect(best).toBeLessThan(SALES.most - 1)
    expect(all[SALES.most - 1].later).toBeGreaterThan(all[SALES.most - 1].simple)
  })
  it('says a model earns its place exactly when it beats last week’s number', () => {
    for (let parts = 1; parts <= SALES.most; parts += 1) {
      const { later, simple } = forecast(parts)
      expect([parts, forecastSays(parts).includes('earns its place')]).toEqual([parts, later < simple])
    }
  })
})

describe('FlowDesk: a decision and its message', () => {
  it('never loses the message once it is written down with the decision', () => {
    for (const stops of [1, 2, 3, 4]) {
      const now = decide(stops, true)
      expect(now.told).toBe(now.saved)
    }
    expect(decide(4, true).sent).toBe(2)
  })
  it('without that, one moment is enough for a decision nobody hears of', () => {
    expect(decide(3, false)).toMatchObject({ saved: true, told: false, sent: 0 })
  })
})

describe('VerityLab: say it, or say nothing', () => {
  it('counts every question once', () => {
    for (let bar = 0; bar <= 1; bar += 0.05) {
      const now = answers(bar)
      expect(now.right + now.wrong + now.silent).toBe(ANSWERS.length)
    }
  })
  it('a higher bar never gives more wrong answers, and costs right ones', () => {
    expect(answers(0).wrong).toBe(5)
    expect(answers(0.85)).toMatchObject({ wrong: 0, given: 4, silent: 8, kept: 3 })
    expect(answersSays(0.85)).toContain('every answer is right. The price: it stays silent 8 times, and 3 times it would have been right')
    expect(answersSays(1)).toContain('It answers nothing')
    expect(answersSays(0)).toContain('5 answers are wrong')
  })
})

describe('DocuLens: a value and its place', () => {
  it('the receipt adds up, and the misread total does not', () => {
    expect(RECEIPT.lines.reduce((sum, line) => sum + line.price, 0)).toBe(4000)
    expect(readField('total', false)).toMatchObject({ reads: '4000', adds: true, person: false })
    expect(readField('total', true)).toMatchObject({ reads: '1000', adds: false, person: true })
    expect(fieldSays('total', true)).toContain('it goes to a person')
  })
  it('a crease across the total changes nothing else', () => {
    for (const key of ['shop', 'date', 'pens']) expect(readField(key, true)).toEqual(readField(key, false))
  })
})

describe('VisionInspect: the scratch or the shadow', () => {
  it('in even light both ways find the scratch and nothing else', () => {
    for (const way of [1, 2]) expect(inspect(0, way)).toMatchObject({ found: PLATE.scratch.length, missed: 0, alarms: 0 })
  })
  it('in slanted light the fixed limit stops good metal, and comparing neighbours does not', () => {
    expect(inspect(0.9, 1).alarms).toBeGreaterThan(20)
    for (let slant = 0; slant <= 1; slant += 0.05) expect([slant, inspect(slant, 2).alarms, inspect(slant, 2).missed]).toEqual([slant, 0, 0])
    expect(plateSays(0.9, 1)).toContain('It saw dark')
  })
})

describe('LinguaBridge: two languages in one sentence', () => {
  it('knows English, is lost in Kinyarwanda, and torn between the two, until it is taught both', () => {
    expect(SAID.map((_, index) => understand(index + 1, false).state)).toEqual(['sure', 'lost', 'torn', 'lost'])
    expect(SAID.map((_, index) => understand(index + 1, true).state)).toEqual(['sure', 'sure', 'sure', 'sure'])
  })
  it('asks when it is torn, and never guesses when it is lost', () => {
    expect(wordsSay(3, false)).toContain('So it asks: “Do you want to pay, or to see what you owe?”')
    expect(wordsSay(2, false)).toContain('I did not understand')
    expect(wordsSay(4, true)).toContain('wants to see what they owe')
  })
})
