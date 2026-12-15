import { describe, expect, it } from 'vitest'

import { optionValue, queryValue } from '@/app/(frontend)/_components/query'
import { formatDate, formatDay, initials, machineDate, paragraphs, plural } from '@/content/format'
import { DISCIPLINES } from '@/content/options'
import { byCompletion, programmesByCompletion } from '@/content/record'
import { makeExcerpt, matchScore, queryTerms, richTextToPlain } from '@/content/text-search'
import { FOOTER_WINGS, HEADER_WINGS, WINGS, wing } from '@/content/wings'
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

  it('links every wing from the header or the footer', () => {
    expect([...HEADER_WINGS, ...FOOTER_WINGS].sort()).toEqual(WINGS.map((entry) => entry.key).sort())
    expect(wing('about').path).toBe('/about')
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
