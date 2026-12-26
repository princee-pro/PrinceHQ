import { describe, expect, it } from 'vitest'

import { type DatedRecord, firstMet } from '@/content/first-met'

// Every skill at the first dated record that lists it (ADR-0036).

const skill = (slug: string) => ({ slug, name: slug.toUpperCase() })
const record = (id: string, start: string | null, end: string | null, ...skills: string[]): DatedRecord => ({
  id,
  kind: 'course',
  title: id,
  from: null,
  href: null,
  period: start === null ? null : { start, end, precision: 'month' },
  skills: skills.map(skill),
})

describe('the order I met them', () => {
  it('places a skill once, at the earliest record that lists it', () => {
    const met = firstMet([record('late', '2025-05', '2025-06', 'a', 'b'), record('early', '2024-02', '2025-03', 'b', 'c', 'c')], ['a', 'b', 'c'].map(skill))
    expect(met.steps.map(({ id, skills, before, total, at }) => [id, skills.map(({ slug }) => slug), before, total, at])).toEqual([
      ['early', ['b', 'c'], 0, 2, 0],
      ['late', ['a'], 2, 3, 15],
    ])
    expect([met.total, met.months, met.undated]).toEqual([3, 15, []])
  })

  it('of two that began together, trusts the shorter one, and an open end the least', () => {
    const met = firstMet([record('open', '2025-01', null, 'a'), record('long', '2025-01', '2025-12', 'a'), record('short', '2025-01', '2025-02', 'a')], [skill('a')])
    expect(met.steps.map(({ id }) => id)).toEqual(['short'])
  })

  it('says which it cannot place, and invents no date', () => {
    const met = firstMet([record('undated', null, null, 'a'), record('dated', '2025', null, 'b')], ['a', 'b', 'c'].map(skill))
    expect(met.undated.map(({ slug }) => slug)).toEqual(['a', 'c'])
    expect(firstMet([], [skill('a')])).toMatchObject({ steps: [], total: 0, months: 0 })
  })
})
