import { describe, expect, it } from 'vitest'

import type { SkillCard } from '@/admin/confirm'
import type { Doc, Entry } from '@/admin/content'
import type { Finding } from '@/admin/health'
import { changeOf, preparedItems, readNotes, toLink } from '@/admin/prepared'

// What is prepared for him to confirm (ADR-0043): an inference is never a fact.

const entry = (collection: Entry['collection'], id: number, title: string, latest: Doc = {}): Entry => {
  const doc = { visibility: 'public', slug: title.toLowerCase(), title, id, ...latest }
  return { collection, id, title, state: 'published', visible: true, kept: false, updatedAt: '', latest: doc, live: doc, above: null }
}
const card = (over: Partial<SkillCard> & Pick<SkillCard, 'key' | 'kind' | 'id' | 'title'>): SkillCard => ({ subject: null, under: null, when: null, says: null, topics: [], linked: [], hints: [], edit: `/admin/collections/${over.kind}/${over.id}`, waits: false, ...over })
const [sql, react] = [entry('skills', 1, 'SQL'), entry('skills', 2, 'React')]
const make = (over: Partial<Parameters<typeof preparedItems>[0]>) => preparedItems({ cards: [], entries: [sql, react], findings: [], notes: [], settled: new Set(), ...over })
const note = (row: Doc) => readNotes({ notes: [{ id: 'a', level: 'documented', record: 'projects:shop', evidence: 'It is there.', where: 'The repository', ...row }] })

describe('notes', () => {
  it('keeps what is a note, and nothing else', () => {
    expect(readNotes(null)).toEqual([])
    expect(readNotes({ notes: [{ id: 'x' }, 'text', null] })).toEqual([])
    expect(note({ level: 'certain' })).toEqual([])
    expect(note({})[0]).toMatchObject({ id: 'n:a', level: 'documented', record: 'projects:shop', skill: null, ways: [] })
  })

  it('goes away by itself once the record lists the skill, or the record is gone', () => {
    const shop = entry('projects', 9, 'Shop')
    const of = (linked: number[]) => make({ entries: [sql, react, shop], notes: note({ skill: 'sql' }), cards: [card({ key: 'projects:9', kind: 'projects', id: 9, title: 'Shop', linked })] }).filter(({ id }) => id === 'n:a')
    expect(of([])).toMatchObject([{ level: 'documented', key: 'projects:9', skill: { id: 1, name: 'SQL' }, where: 'The repository' }])
    expect(of([1])).toEqual([])
    expect(make({ notes: note({ skill: 'sql' }) }).filter(({ id }) => id === 'n:a')).toEqual([])
  })

  it('finds the subject of a school by its name', () => {
    const school = entry('education', 4, 'Diploma')
    const cards = ['Databases', 'Networks'].map((title, index) => card({ key: `education:4:s${index}`, kind: 'education', id: 4, title, subject: `s${index}`, under: 'A school' }))
    const items = make({ entries: [sql, react, school], cards, notes: note({ record: 'education:diploma', skill: 'sql', part: 'Networks', level: 'likely' }) })
    expect(items.find(({ id }) => id === 'n:a')).toMatchObject({ key: 'education:4:s1', record: { title: 'Networks, A school' } })
    // The other subject has a name and nothing else.
    expect(items.find(({ key }) => key === 'education:4:s0')).toMatchObject({ level: 'unknown' })
  })
})

describe('four kinds', () => {
  it('calls a word in his text likely, and the name of a certificate that can be checked documented', () => {
    const hint = { id: 2, name: 'React', because: 'React' }
    const course = (id: number, latest: Doc) => [entry('credentials', id, 'Apps with React', latest), card({ key: `credentials:${id}`, kind: 'credentials', id, title: 'Apps with React', hints: [hint] })] as const
    const [a, cardA] = course(5, { verificationUrl: 'https://example.com/v' })
    const [b, cardB] = course(6, {})
    const items = make({ entries: [sql, react, a, b], cards: [cardA, cardB] })
    expect(items.filter(({ skill }) => skill).map(({ id, level }) => [id, level])).toEqual([['w:credentials:5+2', 'documented'], ['w:credentials:6+2', 'likely']])
  })

  it('names a skill that nothing lists, and drops what he has settled', () => {
    const cards = [card({ key: 'projects:9', kind: 'projects', id: 9, title: 'Shop', linked: [1] })]
    expect(make({ cards }).map(({ id, level }) => [id, level])).toEqual([['s:2', 'unknown']])
    expect(make({ cards, settled: new Set(['s:2']) })).toEqual([])
  })

  it('puts contradictions first', () => {
    const finding = (check: Finding['check'], id: string): Finding => ({ id, check, level: 'broken', record: 'A', says: 'B', href: `/${id}` })
    expect(make({ findings: [finding('proof', 'p'), finding('dates', 'd'), finding('text', 't')] }).map(({ level }) => level)).toEqual(['conflict', 'unknown', 'unknown', 'unknown'])
  })
})

describe('what one press writes', () => {
  it('adds the skills to those the record has, once for each record', () => {
    const cards = [card({ key: 'projects:9', kind: 'projects', id: 9, title: 'Shop', linked: [1] })]
    const line = (id: string, skill: number) => ({ id, level: 'documented' as const, record: { title: '', edit: '', kind: '', live: true }, skill: { id: skill, name: '' }, key: 'projects:9', says: null, evidence: '', where: null, ways: [] })
    expect([...toLink([line('x', 2), line('y', 3), line('z', 4)], new Set(['x', 'y']), cards)]).toEqual([['projects:9', [1, 2, 3]]])
  })

  it('changes a certificate or the skills of a project, and nothing else', () => {
    const skills = new Map([['sql', 1]])
    expect(changeOf('credentials', { status: 'in-progress', completedOn: null, startedOn: '2026-10-01' }, skills)).toEqual({ status: 'in-progress', completedOn: null, startedOn: '2026-10-01T00:00:00.000Z' })
    expect(changeOf('projects', { stack: ['sql'] }, skills)).toEqual({ stack: [1] })
    for (const [collection, change] of [['credentials', { visibility: 'public' }], ['credentials', { status: 'expired!' }], ['projects', { stack: ['gone'] }], ['projects', { _status: 'published' }], ['users', { email: 'a' }], ['credentials', {}], ['credentials', { completedOn: 'soon' }]] as const) expect(changeOf(collection, change, skills)).toBeNull()
  })
})
