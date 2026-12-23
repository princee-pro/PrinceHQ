import { describe, expect, it } from 'vitest'

import { optionValue, queryValue } from '@/app/(frontend)/_components/query'
import { byPeriod, formatDate, formatDay, formatPeriod, initials, machineDate, paragraphs, plural } from '@/content/format'
import { DISCIPLINES } from '@/content/options'
import { standing } from '@/content/projects'
import { byCompletion, programmesByCompletion } from '@/content/record'
import { groupSkills } from '@/content/skill-groups'
import { makeExcerpt, matchScore, queryTerms, richTextToPlain } from '@/content/text-search'
import { WINGS, wing } from '@/content/wings'
import {
  clientKeyFrom,
  CORRESPONDENCE_LIMIT,
  createRateLimiter,
} from '@/server/correspondence/rate-limit'

// P2-03 section 2: credentials grouped by programme, then by completion date.
describe('record ordering', () => {
  const credential = (title: string, completedOn: string | null) => ({ title, completedOn })

  it('puts credentials in progress first, then the most recently completed, ties by title', () => {
    const sorted = [
      credential('B older', '2022-05-01T00:00:00.000Z'),
      credential('In progress', null),
      credential('Newest', '2024-01-01T00:00:00.000Z'),
      credential('A older', '2022-05-01T00:00:00.000Z'),
    ].sort(byCompletion)
    expect(sorted.map((item) => item.title)).toEqual(['In progress', 'Newest', 'A older', 'B older'])
  })

  it('orders programmes and the courses inside each one', () => {
    const programmes = programmesByCompletion([
      { ...credential('Programme one', '2021-01-01T00:00:00.000Z'), courses: [credential('Course a', '2020-01-01T00:00:00.000Z'), credential('Course b', '2020-06-01T00:00:00.000Z')] },
      { ...credential('Programme two', '2023-01-01T00:00:00.000Z'), courses: [] },
    ])
    expect(programmes.map((programme) => programme.title)).toEqual(['Programme two', 'Programme one'])
    expect(programmes[1]?.courses.map((course) => course.title)).toEqual(['Course b', 'Course a'])
  })
})

describe('format', () => {
  it('formats months and years in UTC', () => {
    expect(formatDate('2024-03-01T00:00:00.000Z')).toBe('March 2024')
    expect(formatDate('2024-03-01T00:00:00.000Z', 'year')).toBe('2024')
    expect(formatDay('2024-03-04T00:00:00.000Z')).toBe('4 March 2024')
    expect(formatDate('not a date')).toBe('')
  })

  it('gives machine-readable dates', () => {
    expect(machineDate('2024-03-01T00:00:00.000Z')).toBe('2024-03')
    expect(machineDate('2024-03-01T00:00:00.000Z', 'year')).toBe('2024')
  })

  it('makes monogram initials', () => {
    expect(initials('Example Lab (synthetic)')).toBe('EL')
    expect(initials('The University of Examples')).toBe('UE')
    expect(initials('  ')).toBe('·')
  })

  it('pluralises and splits paragraphs', () => {
    expect(plural(1, 'exhibit')).toBe('1 exhibit')
    expect(plural(3, 'entry', 'entries')).toBe('3 entries')
    expect(paragraphs('One.\n\nTwo.\n  \nThree.')).toEqual(['One.', 'Two.', 'Three.'])
    expect(paragraphs(null)).toEqual([])
  })
})

describe('text search', () => {
  it('splits a query into distinct lower-case terms of two characters or more', () => {
    expect(queryTerms('Data  data, a ML-pipeline!')).toEqual(['data', 'ml', 'pipeline'])
    expect(queryTerms('x'.repeat(500))[0]?.length).toBe(100)
  })

  it('matches only when every term appears', () => {
    expect(matchScore('A data pipeline', ['data', 'pipeline'])).toBe(2)
    expect(matchScore('A data store', ['data', 'pipeline'])).toBe(0)
    expect(matchScore('anything', [])).toBe(0)
  })

  it('cuts an excerpt around the first match', () => {
    const text = `${'a '.repeat(100)}needle${' b'.repeat(100)}`
    const excerpt = makeExcerpt(text, ['needle'])
    expect(excerpt).toContain('needle')
    expect(excerpt.startsWith('…')).toBe(true)
    expect(excerpt.endsWith('…')).toBe(true)
  })

  it('reads the text out of a Lexical value', () => {
    const value = {
      root: {
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'First' }] },
          { type: 'paragraph', children: [{ type: 'text', text: 'second.' }] },
        ],
      },
    }
    expect(richTextToPlain(value)).toBe('First second.')
    expect(richTextToPlain(null)).toBe('')
  })
})

describe('query strings', () => {
  it('reads the first value of a key', () => {
    expect(queryValue({ q: ['one', 'two'] }, 'q')).toBe('one')
    expect(queryValue({ q: '' }, 'q')).toBeNull()
    expect(queryValue({}, 'q')).toBeNull()
  })

  it('accepts only a known option', () => {
    expect(optionValue({ discipline: 'research' }, 'discipline', DISCIPLINES)).toBe('research')
    expect(optionValue({ discipline: '<script>' }, 'discipline', DISCIPLINES)).toBeNull()
  })
})

describe('wings', () => {
  it('lists every wing once, each with a path, a label and what it holds', () => {
    expect(new Set(WINGS.map((entry) => entry.key)).size).toBe(WINGS.length)
    for (const entry of WINGS) {
      expect(entry.path).toMatch(/^\/[a-z]+$/)
      expect(entry.defaultLabel).not.toBe('')
      expect(entry.holds).not.toBe('')
    }
  })

  it('finds a wing by its key', () => {
    expect(wing('about').path).toBe('/about')
  })
})

describe('periods (ADR-0018)', () => {
  const month = (start: string, end: string | null) => ({ start, end, precision: 'month' as const })

  it('writes a period in words, and an open one as "to present"', () => {
    expect(formatPeriod(month('2025-05', '2026-11'))).toBe('May 2025 to November 2026')
    expect(formatPeriod(month('2025-09', null))).toBe('September 2025 to present')
    expect(formatPeriod(month('2024-02', '2024-02'))).toBe('February 2024')
    expect(formatPeriod({ start: '2021', end: '2022', precision: 'year' })).toBe('2021 to 2022')
  })

  it('puts what still goes on first, then the latest end, and undated entries last', () => {
    const open = month('2025-09', null)
    const late = month('2025-05', '2026-11')
    const early = month('2022-01', '2025-07')
    expect([null, early, open, late].sort(byPeriod)).toEqual([open, late, early, null])
  })
})

describe('skill groups (ADR-0019)', () => {
  const skill = (name: string, groups: string[], order: number | null = null) => ({ name, groups, order })

  it('lists a skill in each of its groups, in order, and never drops one without a group', () => {
    const groups = groupSkills([skill('SQL', ['data-science', 'data-engineering'], 2), skill('Python', ['data-science'], 1), skill('Loose', [])])
    expect(groups.map((group) => [group.value, group.skills.map(({ name }) => name)])).toEqual([
      ['data-science', ['Python', 'SQL']],
      ['data-engineering', ['SQL']],
      ['more', ['Loose']],
    ])
  })
})

describe('what a project says about itself (ADR-0019)', () => {
  it("prefers the owner's words, falls back to the status, and says nothing without either", () => {
    expect(standing({ nature: 'design-study', stateNote: 'Designed, not built yet', status: 'design-stage' })).toBe('Design study. Designed, not built yet')
    expect(standing({ nature: null, stateNote: null, status: 'in-development' })).toBe('In active development')
    expect(standing({ nature: null, stateNote: null, status: null })).toBeNull()
  })
})

describe('correspondence rate limit', () => {
  it('allows the limit, then refuses until the window ends', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 })
    expect(limiter.take('a', 0)).toBe(true)
    expect(limiter.take('a', 10)).toBe(true)
    expect(limiter.take('a', 20)).toBe(false)
    expect(limiter.take('b', 20)).toBe(true)
    expect(limiter.take('a', 1000)).toBe(true)
  })

  it('uses five attempts per ten minutes', () => {
    expect(CORRESPONDENCE_LIMIT).toEqual({ limit: 5, windowMs: 600_000 })
  })

  it('keys clients by the first forwarded address', () => {
    expect(clientKeyFrom(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }))).toBe('203.0.113.7')
    expect(clientKeyFrom(new Headers({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2')
    expect(clientKeyFrom(new Headers())).toBe('unknown')
  })
})
