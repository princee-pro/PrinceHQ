import { describe, expect, it } from 'vitest'

import type { Period } from '@/content/format'
import { byStart, placeOnLine, shortName, shortTitle, yearsOf } from '@/content/record-line'
import { standingOf } from '@/content/projects'

const period = (start: string, end: string | null): Period => ({ start: `${start}-01T00:00:00.000Z`, end: end && `${end}-01T00:00:00.000Z`, precision: 'month' })

describe('the record on one line of years (ADR-0049)', () => {
  const bars = [{ period: period('2018-01', '2020-07') }, { period: period('2024-07', '2024-12') }]

  it('shows whole years, and no year that holds nothing', () => {
    expect(yearsOf(bars)).toEqual([2018, 2019, 2020, 2021, 2022, 2023, 2024])
    expect(yearsOf([])).toEqual([])
  })

  it('places a period in hundredths, until the end of the month it names', () => {
    const years = yearsOf(bars)
    expect(placeOnLine(bars[0].period, years)).toEqual({ from: 0, long: 37 })
    const last = placeOnLine(bars[1].period, years)
    expect(last.from + last.long).toBe(100)
  })

  it('lets what is still going on reach today, and never leaves the line', () => {
    const now = [{ period: period('2020-01', null) }]
    const place = placeOnLine(now[0].period, yearsOf(now))
    expect(place.from).toBe(0)
    expect(place.from + place.long).toBeLessThanOrEqual(100)
  })

  it('puts what began first on top, and the longer of two that began together', () => {
    const [a, b, c] = [{ period: period('2022-01', '2022-03') }, { period: period('2021-09', '2022-01') }, { period: period('2022-01', '2025-07') }]
    expect([a, b, c].sort(byStart)).toEqual([b, c, a])
  })

  it('uses the short name an organisation gives itself, and a title without the kind of paper', () => {
    expect(shortName('Example University of Everything (EUE)')).toBe('EUE')
    expect(shortName('Example Lab (synthetic)')).toBe('Example Lab (synthetic)')
    expect(shortTitle('Example Developer Professional Certificate')).toBe('Example Developer')
    expect(shortTitle('Certificate')).toBe('Certificate')
  })
})

describe('how much of a project stands', () => {
  it('is what the owner chose, else what its status says, and never more than that', () => {
    expect(standingOf('runs', 'design-stage')).toBe('runs')
    expect(standingOf(null, 'design-stage')).toBe('design')
    expect(standingOf(null, 'concept')).toBe('design')
    expect(standingOf(null, 'completed')).toBe('runs')
    expect(standingOf(null, 'prototype')).toBe('building')
    expect(standingOf('live', null)).toBe('building')
  })
})
