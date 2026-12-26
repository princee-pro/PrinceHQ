import { describe, expect, it } from 'vitest'

import { periodOf, readKey, skillCards, skillRows, withSkills } from '@/admin/confirm'
import type { Doc, Entry } from '@/admin/content'
import type { DatedRecord } from '@/content/first-met'
import { isSpan, readYear, sayMet, skillDates } from '@/content/skill-dates'

// What only he can say, in one place, and four dates that are not the same
// thing (ADR-0039).

const record = (id: string, kind: DatedRecord['kind'], start: string | null, end: string | null, provenOn: string | null = null, ...skills: string[]): DatedRecord => ({ id, kind, title: id, from: null, href: null, period: start === null ? null : { start, end, precision: 'month' }, skills: (skills.length > 0 ? skills : ['a']).map((slug) => ({ slug, name: slug })), provenOn })

describe('four dates', () => {
  const records = [record('role', 'work', '2024-02', '2025-03'), record('school', 'study', '2022-01', '2025-07'), record('course', 'course', '2025-10', '2025-10', '2025-10-08'), record('other', 'course', '2025-10', '2025-10', '2025-10-02'), record('undated', 'course', null, null), record('elsewhere', 'work', '2020-01', '2021-01', null, 'b')]

  it('keeps studied, used at work and proven apart, and invents none of them', () => {
    const dates = skillDates('a', records)
    expect([dates.met, dates.studied?.id, dates.atWork?.id, dates.documented?.id]).toEqual([null, 'school', 'role', 'other'])
    expect(dates.all.map(({ id }) => id)).toEqual(['school', 'role', 'other', 'course'])
    expect(skillDates('nobody', records)).toEqual({ met: null, studied: null, atWork: null, documented: null, all: [], contradicts: null })
  })

  it('notices when his word comes after a record that was already over', () => {
    const says = (year: number) => skillDates('a', records, { year, about: true, how: null }).contradicts?.id ?? null
    // The school began in 2022 and ended in 2025: 2024 may well be right.
    expect([says(2019), says(2024), says(2026)]).toEqual([null, null, 'school'])
  })

  it('says what it knows: a year, about a year, a day or a stretch of months', () => {
    expect([sayMet({ year: 2019, about: true, how: null }), sayMet({ year: 2019, about: false, how: null })]).toEqual(['about 2019', '2019'])
    expect([isSpan({ period: { start: '2025-10', end: '2025-10', precision: 'month' } }), isSpan({ period: { start: '2025-10', end: null, precision: 'month' } })]).toEqual([false, true])
    expect(['2019', 2019, '19', 1889, 2090, null, ''].map((value) => readYear(value, 2026))).toEqual([2019, 2019, null, null, null, null, null])
  })
})

let next = 1
const entry = (collection: Entry['collection'], title: string, latest: Doc = {}, extra: Partial<Entry> = {}): Entry => {
  const id = extra.id ?? next++
  const doc = { visibility: 'public', title, id, ...latest }
  return { collection, id, title, state: 'published', visible: true, kept: false, updatedAt: '', latest: doc, live: doc, above: null, ...extra }
}

const [sql, python, docker] = [entry('skills', 'SQL', {}, { id: 101 }), entry('skills', 'Python', { metYear: 2019, metHow: 'A friend' }, { id: 102 }), entry('skills', 'Docker', { kind: 'tool' }, { id: 103 })]
const org = entry('organizations', 'A school', {}, { id: 50 })
const school = entry('education', 'Diploma', { institution: 50, startDate: '2022-01-01', endDate: '2025-07-01', modules: [{ id: 'm1', name: 'Databases', topics: [{ topic: 'SQL by hand' }] }, { id: 'm2', name: 'Programming', skills: [102] }] }, { id: 1 })
const programme = entry('credentials', 'Programme', { kind: 'program', startedOn: '2025-05-01', completedOn: '2025-11-01', skills: [101] }, { id: 2 })
const course = entry('credentials', 'Python in a week', { kind: 'course', parent: 2, completedOn: '2025-10-08', verificationUrl: 'https://issuer.example/1', skills: [] }, { id: 3 })
const undated = entry('credentials', 'A course without a day', { kind: 'course', parent: 2 }, { id: 4 })
const role = entry('experience', 'Engineer', { startDate: '2024-02-01', endDate: '2025-03-01', summary: 'Pipelines in Python.', stack: [101] }, { id: 5 })
const project = entry('projects', 'A project', { skills: [101], stack: [103] }, { id: 6 })
const secret = entry('projects', 'Kept to himself', {}, { id: 7, visible: false, state: 'draft', kept: true })
const all = [sql, python, docker, org, school, programme, course, undated, role, project, secret]

describe('the cards', () => {
  const { cards, schools } = skillCards(all)
  const of = (key: string) => cards.find((card) => card.key === key)

  it('makes one of each subject, course, role and project, and leaves out what he keeps private', () => {
    expect(cards.map(({ key }) => key)).toEqual(['education:1:m1', 'education:1:m2', 'credentials:3', 'credentials:4', 'experience:5', 'projects:6'])
    expect(schools).toEqual([{ id: 1, title: 'A school', under: 'Diploma', when: 'January 2022 to July 2025', subjects: 2, edit: '/admin/collections/education/1' }])
  })

  it('suggests only what the words of the record name, says which word, and ticks nothing', () => {
    expect(of('education:1:m1')).toMatchObject({ linked: [], hints: [{ id: 101, because: 'SQL' }], under: 'A school', topics: ['SQL by hand'] })
    expect(of('credentials:3')).toMatchObject({ linked: [], hints: [{ id: 102, because: 'Python' }], when: 'October 2025' })
    expect(of('experience:5')).toMatchObject({ linked: [101], hints: [{ id: 102 }] })
    // Without a day of its own: while its programme ran.
    expect(of('credentials:4')?.when).toBe('May 2025 to November 2025')
    expect(of('projects:6')?.linked).toEqual([101, 103])
  })

  it('reads the dates of each skill from the same records', () => {
    const rows = skillRows(all)
    expect(rows.map(({ name }) => name)).toEqual(['Docker', 'Python', 'SQL'])
    expect(rows[1]).toMatchObject({ met: { year: 2019, about: true, how: 'A friend' }, dates: { studied: { title: 'A school' }, atWork: null, documented: null } })
    // The programme speaks through its courses, so its own list places nothing.
    expect(rows[2].dates).toMatchObject({ studied: null, atWork: { title: 'Engineer' } })
    expect(periodOf({ startDate: null })).toBeNull()
  })
})

describe('what a confirmation writes', () => {
  const tools = new Set([103])
  it('nothing, when it says what the record says already', () => {
    expect(withSkills('experience', role.latest, null, [101], tools)).toBeNull()
    expect(withSkills('projects', project.latest, null, [103, 101], tools)).toBeNull()
    expect(withSkills('education', school.latest, 'm2', [102], tools)).toBeNull()
    expect(withSkills('education', school.latest, 'gone', [102], tools)).toBeNull()
  })

  it('only the one subject, and leaves its neighbours as they are', () => {
    expect(withSkills('education', school.latest, 'm1', [101], tools)).toEqual({ modules: [{ id: 'm1', name: 'Databases', topics: [{ topic: 'SQL by hand' }], skills: [101] }, { id: 'm2', name: 'Programming', skills: [102] }] })
  })

  it('a new tool of a project among its tools, a new skill among its skills', () => {
    expect(withSkills('projects', { skills: [101], stack: [] }, null, [103, 102], tools)).toEqual({ skills: [102], stack: [103] })
  })

  it('takes only the keys this page makes', () => {
    expect(readKey('education:1:m1')).toEqual({ kind: 'education', id: 1, subject: 'm1' })
    expect(readKey('projects:6')).toEqual({ kind: 'projects', id: 6, subject: null })
    for (const key of ['education:1', 'projects:6:x', 'users:1', 'projects:-1', 'projects:1e3', '', null, 7]) expect(readKey(key)).toBeNull()
  })
})
