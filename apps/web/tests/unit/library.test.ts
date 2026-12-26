import { describe, expect, it } from 'vitest'

import { appliedOf, arrangementsOf, entriesOf, type LibraryProgramme, type LibrarySource, proofOf, railOf } from '@/content/library'

// The credential library (ADR-0037): one list, six arrangements, and nothing
// said that a record does not hold.

const skill = (slug: string, discipline = 'software') => ({ slug, name: slug.toUpperCase(), discipline })
const course = (id: number, more: Partial<LibrarySource> = {}): LibrarySource => ({ id, title: `Course ${id}`, issuer: { name: 'IBM' }, completedOn: null, period: null, status: 'completed', verificationUrl: null, certificate: null, skills: [], ...more })
const proven = { verificationUrl: 'https://example.org/v', certificate: {} }
const programmes: LibraryProgramme[] = [
  { ...course(1, { ...proven, period: { start: '2025-05', end: '2025-11' }, completedOn: '2025-11-02', skills: [skill('sql'), skill('git')] }), courses: [course(2, { ...proven, completedOn: '2025-08-06', skills: [skill('git')] }), course(3, { ...proven, completedOn: '2025-08-07', skills: [skill('sql', 'data')] })] },
  { ...course(4, { issuer: { name: 'ALX' }, period: { start: '2025-10', end: '2025-12' }, skills: [skill('sql', 'data')] }), courses: [] },
  { ...course(5, { issuer: { name: 'Academy' }, period: { start: '2026-01', end: '2026-02' } }), courses: [course(6), course(7)] },
]
const entries = entriesOf(programmes, [course(8, { verificationUrl: 'https://example.org/v' })])
const by = (key: string) => arrangementsOf(entries).find((arrangement) => arrangement.key === key)?.groups.map(({ title, entries: ids }) => [title, ids])

describe('an entry', () => {
  it('says what can be checked, and nothing more', () => {
    expect([proofOf({ ...proven }), proofOf({ ...proven, certificate: null }), proofOf({ ...proven, verificationUrl: null }), proofOf({ verificationUrl: null, certificate: null })]).toEqual(['both', 'link', 'picture', 'none'])
  })
  it('without a day keeps the months of its programme, and no day', () => {
    expect(entries.find(({ id }) => id === 6)).toMatchObject({ day: null, within: { start: '2026-01', end: '2026-02' }, institution: 'IBM' })
  })
})

describe('the arrangements', () => {
  it('hold every entry once by programme, institution, date and proof', () => {
    for (const key of ['programme', 'date', 'proof', 'institution']) expect(by(key)?.flatMap(([, ids]) => ids as number[]).sort(), key).toEqual(entries.map(({ id }) => id))
  })
  it('count a course for its skills, and a programme only when its courses are not listed', () => {
    expect(by('skill')).toEqual([['SQL', [3, 4]], ['GIT', [2]]])
  })
  it('go from the newest month to the oldest, and say which have no day', () => {
    expect(by('date')).toEqual([['November 2025', [1]], ['August 2025', [3, 2]], ['Without a day of their own', [4, 5, 6, 7, 8]]])
  })
  it('leave out one that would say nothing', () => {
    expect(arrangementsOf(entriesOf([], [course(1)])).map(({ key }) => key)).toEqual(['programme'])
  })
})

describe('the line of time', () => {
  const rail = railOf(entries)
  it('begins with the first month, and marks each year after it', () => {
    expect(rail?.years.map(({ label }) => label)).toEqual(['May 2025', '2026'])
  })
  it('gives programmes that ran at once a row each', () => {
    expect(rail?.programmes.map(({ id, row }) => [id, row])).toEqual([[1, 0], [4, 1], [5, 0]])
  })
  it('puts courses of the same days on one pile, and one without a day in its programme’s months', () => {
    const [a, b] = [2, 3].map((id) => rail?.sheets.find((sheet) => sheet.id === id))
    expect([a?.x === b?.x, a?.level, b?.level, a?.dated]).toEqual([true, 0, 1, true])
    const bar = rail?.programmes.find(({ id }) => id === 5)
    for (const id of [6, 7]) {
      const sheet = rail?.sheets.find((option) => option.id === id)
      expect(sheet?.dated).toBe(false)
      expect(sheet?.x).toBeGreaterThanOrEqual((bar?.from ?? 0) - 2.1)
      expect(sheet?.x).toBeLessThanOrEqual(bar?.to ?? 0)
    }
  })
  it('is not drawn without a date', () => {
    expect(railOf(entriesOf([{ ...course(1), courses: [] }], []))).toBeNull()
  })
})

describe('where a skill was put to work', () => {
  it('names roles and built projects, never a design', () => {
    const evidence = new Map([['sql', { usedIn: [{ title: 'Built', href: '/a', built: true }, { title: 'Design', href: '/b', built: false }], practisedAt: [{ title: 'Engineer', href: null, from: 'Company' }] }]])
    expect(appliedOf([skill('sql'), skill('git')], evidence).map(({ places }) => places.map(({ title }) => title))).toEqual([['Company', 'Built'], []])
  })
})
