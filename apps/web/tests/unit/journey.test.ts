import { describe, expect, it } from 'vitest'

import { buildJourney, type JourneyEntry } from '@/content/journey'

const entry = (id: string, start: string, end: string | null, precision: 'month' | 'year' = 'month'): JourneyEntry => ({
  id,
  kind: 'work',
  title: id,
  detail: null,
  href: null,
  period: { start, end, precision },
})
const today = new Date('2026-12-23T00:00:00.000Z')

describe('the journey axis (S4-B)', () => {
  it('counts months from January of the first year, both ends included', () => {
    const journey = buildJourney([entry('b', '2022-04', '2023-06'), entry('a', '2021-02', '2021-02')], today)
    expect(journey.years).toEqual([2021, 2022, 2023])
    expect(journey.months).toBe(36)
    expect(journey.bars.map(({ id, start, length }) => [id, start, length])).toEqual([
      ['a', 1, 1],
      ['b', 15, 15],
    ])
  })

  it('draws an open period to today, and a year as a whole year', () => {
    const journey = buildJourney([entry('open', '2026-10', null), entry('year', '2025', '2025', 'year')], today)
    expect(journey.years).toEqual([2025, 2026])
    expect(journey.bars.map(({ id, start, length }) => [id, start, length])).toEqual([
      ['year', 0, 12],
      ['open', 21, 3],
    ])
  })

  it('names what ran in the same months: a shared month counts, a neighbouring one does not', () => {
    const journey = buildJourney([entry('a', '2025-01', '2025-03'), entry('b', '2025-03', '2025-05'), entry('c', '2025-06', null)], today)
    expect(Object.fromEntries(journey.bars.map((bar) => [bar.id, bar.overlaps]))).toEqual({ a: ['b'], b: ['a'], c: [] })
  })

  it('is empty without entries', () => {
    expect(buildJourney([], today)).toEqual({ years: [], months: 0, bars: [] })
  })
})
