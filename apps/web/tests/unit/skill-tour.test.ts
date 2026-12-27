import { describe, expect, it } from 'vitest'

import { sentenceWith, skillTour, type SkillTourInput, type TourProject, wayInWords } from '@/content/skill-tour'

// A tour for any skill (ADR-0042).

const course = (title: string, over: Partial<SkillTourInput['courses'][number]> = {}) => ({ title, href: `/credentials/${title}`, from: 'A programme', part: true, topics: [], finished: null, period: null, proven: false, ...over })
const project = (slug: string, over: Partial<TourProject> = {}): TourProject => ({ title: slug, href: `/projects/${slug}`, slug, stateNote: null, built: true, passages: [], ...over })
const role = { title: 'Engineer', href: '/experience/a', from: 'A house', period: null }
const make = (over: Partial<SkillTourInput>) => skillTour({ slug: 'python', name: 'Python', courses: [], roles: [], projects: [], ...over })

describe('a tour that nobody writes', () => {
  it('needs three stops of two kinds: less says no more than the page', () => {
    expect(make({ courses: [course('a'), course('b'), course('c')] })).toBeNull()
    expect(make({ courses: [course('a')], projects: [project('p')] })).toBeNull()
    expect(make({ courses: [course('a')], roles: [role], projects: [project('p')] })?.stops.map(({ kind }) => kind)).toEqual(['learned', 'used', 'built'])
  })

  it('leaves out what has no page, and counts what it passes by', () => {
    const tour = make({ courses: [course('a', { href: null }), course('b'), course('c'), course('d')], roles: [role], projects: [project('p')] })
    expect(tour?.stops.map(({ title }) => title)).toEqual(['b', 'c', 'A house', 'p'])
    expect(tour?.left).toBe(1)
  })

  it('takes a certificate that can be checked before one that cannot, and says no more about dates than the record does', () => {
    const tour = make({
      courses: [course('early', { finished: '2025-01-02' }), course('checked', { finished: '2025-10-02', proven: true }), course('months', { part: false, from: 'IBM', finished: '2026-06-01', period: { start: '2026-02', end: '2026-06', precision: 'month' }, proven: true })],
      projects: [project('p')],
    })
    expect(tour?.stops[0]).toMatchObject({ title: 'checked', say: 'Part of A programme, finished on 2 October 2025. You can check the certificate there.' })
    // The day behind "June 2026" is a placeholder: it is never said.
    expect(tour?.stops[1].say).toBe('From IBM, February 2026 to June 2026. You can check the certificate there.')
  })

  it('leads to the sentence that names the skill, and never calls a design built', () => {
    const passages = [
      { href: '/projects/p', part: 'exhibit-1', heading: 'Python', words: 'Nothing here.' },
      { href: '/projects/p/inside', part: 'exhibit-3', heading: null, words: 'A first sentence about the weather outside. The service that decides is written in Python and answers alone.' },
    ]
    const tour = make({ roles: [role], projects: [project('plain'), project('p', { passages }), project('plan', { built: false, passages })] })
    expect(tour?.stops[1]).toMatchObject({ href: '/projects/p/inside#exhibit-3', path: '/projects/p/inside', quote: 'The service that decides is written in Python and answers alone.' })
    expect(tour?.stops[3]).toMatchObject({ kind: 'planned' })
    expect(tour?.stops[3].say).toMatch(/^A design that calls for it\. It is not built yet\./)
  })

  it('has a short way: the best of each kind', () => {
    const tour = make({ courses: [course('a'), course('b')], roles: [role], projects: [project('p'), project('q')] })
    expect(tour?.stops.filter(({ short }) => short).map(({ title }) => title)).toEqual(['a', 'A house', 'p'])
    expect(make({ courses: [course('a')], roles: [role], projects: [project('p')] })?.stops.some(({ short }) => short)).toBe(false)
    expect(wayInWords(tour?.stops ?? [])).toBe('2 courses, 1 role and 2 projects')
  })
})

describe('sentenceWith', () => {
  it('takes whole sentences of a readable length, and words of their own', () => {
    expect(sentenceWith('Python', 'Python 3.12, separate from the host.')).toBeNull()
    expect(sentenceWith('SQL', 'The whole record lives in PostgreSQL and nowhere else at all.')).toBeNull()
    expect(sentenceWith('Python', `${'Python and '.repeat(40)}more.`)).toBeNull()
    expect(sentenceWith('Retrieval-augmented generation (RAG)', 'It answers with RAG over the approved notes only.')).toBe('It answers with RAG over the approved notes only.')
  })
})
