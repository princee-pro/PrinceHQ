import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { addSubject, confirmSkills, reopen, saveMet } from '@/admin/confirm-store'
import { acceptPrepared, askAgain, readPrepared, settlePrepared, takeWay } from '@/admin/prepared-store'
import { CONFIRMED, PREPARED, readPreference, writeNote } from '@/admin/preferences'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// The page "To confirm" writes drafts, as the person who is signed in, and
// nothing for anybody else (ADR-0039).

let payload: Payload
let signedIn: Headers
const nobody = new Headers()
const id = { sql: 0, docker: 0, school: 0, project: 0 }
let subject = ''

beforeAll(async () => {
  payload = await startTestPayload()
  await payload.create({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } as never })
  const { token } = await payload.login({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } })
  signedIn = new Headers({ Authorization: `JWT ${token}` })
  const open = { visibility: 'public', verification: 'unverified', _status: 'published' }
  id.sql = Number((await payload.create({ collection: 'skills', data: { ...open, name: 'SQL', slug: 'sql', discipline: 'data-engineering' } as never, ...quiet })).id)
  id.docker = Number((await payload.create({ collection: 'skills', data: { ...open, name: 'Docker', slug: 'docker', kind: 'tool', discipline: 'software-engineering' } as never, ...quiet })).id)
  const school = await payload.create({ collection: 'education', data: { ...open, title: 'Diploma', slug: 'diploma', status: 'completed', modules: [{ name: 'Databases' }, { name: 'Programming' }] } as never, ...quiet })
  id.school = Number(school.id)
  subject = String(school.modules?.[0].id)
  id.project = Number((await payload.create({ collection: 'projects', data: { ...open, title: 'A', slug: 'a', gallery: 'collection', tier: 'standard', summary: 'First.' } as never, ...quiet })).id)
})
afterAll(() => stopTestPayload(payload))

const confirmed = async () => {
  const { user } = await payload.auth({ headers: signedIn })
  return readPreference(payload, user as never, CONFIRMED)
}

describe('to confirm', () => {
  it('refuses anybody who is not signed in, and anything that is not on the page', async () => {
    for (const answer of [await confirmSkills(payload, nobody, `projects:${id.project}`, [id.sql]), await reopen(payload, nobody, `projects:${id.project}`), await addSubject(payload, nobody, id.school, 'X'), await saveMet(payload, nobody, [{ id: id.sql, year: 2020 }])]) expect(answer).toEqual({ ok: false, says: 'Log in first.' })
    for (const [key, skills] of [['users:1', []], [`projects:${id.project}`, ['1']], [`projects:${id.project}`, [999_999]], [`education:${id.school}:gone`, []]] as const) expect((await confirmSkills(payload, signedIn, key, skills)).ok).toBe(false)
    expect(await confirmed()).toEqual([])
  })

  it('saves the skills of one subject as a draft, and visitors see it only once it is published', async () => {
    const key = `education:${id.school}:${subject}`
    expect(await confirmSkills(payload, signedIn, key, [id.sql])).toMatchObject({ ok: true, changed: 1 })
    const live = await payload.findByID({ collection: 'education', id: id.school, depth: 0 })
    const draft = await payload.findByID({ collection: 'education', id: id.school, depth: 0, draft: true })
    expect([live._status, live.modules?.[0].skills ?? [], draft._status, draft.modules?.map(({ name, skills }) => [name, skills ?? []])]).toEqual(['published', [], 'draft', [['Databases', [id.sql]], ['Programming', []]]])
    expect(await confirmed()).toEqual([key])
    // Confirmed again without a change: nothing is written.
    const before = (await payload.findVersions({ collection: 'education', where: { parent: { equals: id.school } }, limit: 0 })).totalDocs
    expect(await confirmSkills(payload, signedIn, key, [id.sql])).toMatchObject({ ok: true, changed: 0 })
    expect((await payload.findVersions({ collection: 'education', where: { parent: { equals: id.school } }, limit: 0 })).totalDocs).toBe(before)
    expect(await reopen(payload, signedIn, key)).toMatchObject({ ok: true })
    expect(await confirmed()).toEqual([])
  })

  it('puts a tool of a project among its tools', async () => {
    await confirmSkills(payload, signedIn, `projects:${id.project}`, [id.sql, id.docker])
    const draft = await payload.findByID({ collection: 'projects', id: id.project, depth: 0, draft: true })
    expect([draft.skills, draft.stack]).toEqual([[id.sql], [id.docker]])
  })

  it('adds a subject once, beside those that are there', async () => {
    expect(await addSubject(payload, signedIn, id.school, '  Networks ')).toMatchObject({ ok: true })
    expect(await addSubject(payload, signedIn, id.school, 'networks')).toMatchObject({ ok: false })
    expect(await addSubject(payload, signedIn, id.school, ' ')).toMatchObject({ ok: false })
    const draft = await payload.findByID({ collection: 'education', id: id.school, depth: 0, draft: true })
    expect(draft.modules?.map(({ name }) => name)).toEqual(['Databases', 'Programming', 'Networks'])
    expect(draft.modules?.[0].skills).toEqual([id.sql])
  })

  it('writes his own year, and only where it is new', async () => {
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: '2019', about: true, how: ' In class ' }, { id: id.docker, year: '', about: true, how: '' }])).toMatchObject({ ok: true, changed: 1 })
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: 2019, about: true, how: 'In class' }])).toMatchObject({ ok: true, changed: 0 })
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: '1850' }])).toMatchObject({ ok: false })
    const draft = await payload.findByID({ collection: 'skills', id: id.sql, depth: 0, draft: true })
    expect([draft.metYear, draft.metAbout, draft.metHow]).toEqual([2019, true, 'In class'])
    expect((await payload.findByID({ collection: 'skills', id: id.sql, depth: 0 })).metYear ?? null).toBeNull()
    // Taken back: the year and what belongs to it.
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: null }])).toMatchObject({ ok: true, changed: 1 })
    expect((await payload.findByID({ collection: 'skills', id: id.sql, depth: 0, draft: true })).metHow ?? null).toBeNull()
  })

  it('knows a stretch of years, and that he does not remember', async () => {
    const read = async () => {
      const draft = await payload.findByID({ collection: 'skills', id: id.sql, depth: 0, draft: true })
      return [draft.metYear ?? null, draft.metUntil ?? null, draft.metUnknown ?? false]
    }
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: 2019, until: 2021 }])).toMatchObject({ ok: true, changed: 1 })
    expect(await read()).toEqual([2019, 2021, false])
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: 2019, until: 2018 }])).toMatchObject({ ok: false })
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: '', unknown: true }])).toMatchObject({ ok: true, changed: 1 })
    expect(await read()).toEqual([null, null, true])
    expect(await saveMet(payload, signedIn, [{ id: id.sql, year: '', unknown: true }])).toMatchObject({ ok: true, changed: 0 })
  })
})

describe('prepared for him', () => {
  const me = async () => (await payload.auth({ headers: signedIn })).user as never
  const all = async () => (await readPrepared(payload, await me())).items

  it('changes nothing before he says so, then saves drafts, and never publishes', async () => {
    const other = Number((await payload.create({ collection: 'projects', data: { visibility: 'public', verification: 'unverified', _status: 'published', title: 'B', slug: 'b', gallery: 'collection', tier: 'standard', summary: 'Second.' } as never, ...quiet })).id)
    const course = Number((await payload.create({ collection: 'credentials', data: { visibility: 'public', verification: 'unverified', _status: 'published', title: 'A course', slug: 'a-course', kind: 'single', status: 'completed', completedOn: '2026-06-01T00:00:00.000Z' } as never, ...quiet })).id)
    await writeNote(payload, await me(), PREPARED, {
      asOf: '2026-12-27T00:00:00.000Z',
      notes: [
        { id: 'sql', level: 'documented', record: 'projects:b', skill: 'sql', evidence: 'In its files.', where: 'The repository' },
        { id: 'docker', level: 'documented', record: 'projects:b', skill: 'docker', evidence: 'In its files.', where: 'The repository' },
        { id: 'course', level: 'conflict', record: 'credentials:a-course', says: 'Completed.', evidence: 'It still runs.', where: 'A message', ways: [{ label: 'It runs', change: { status: 'in-progress', completedOn: null } }, { label: 'No', change: { visibility: 'private' } }] },
      ],
    })
    const items = await all()
    expect(items.filter(({ id: name }) => name.startsWith('n:')).map(({ id: name, level }) => [name, level])).toEqual([['n:course', 'conflict'], ['n:sql', 'documented'], ['n:docker', 'documented']])
    expect((await payload.findByID({ collection: 'projects', id: other, depth: 0, draft: true })).skills ?? []).toEqual([])

    for (const answer of [await acceptPrepared(payload, nobody, ['n:sql']), await settlePrepared(payload, nobody, ['n:sql']), await takeWay(payload, nobody, 'n:course', 0), await askAgain(payload, nobody)]) expect(answer).toEqual({ ok: false, says: 'Log in first.' })
    expect(await acceptPrepared(payload, signedIn, ['n:gone'])).toMatchObject({ ok: false })
    expect(await acceptPrepared(payload, signedIn, ['n:sql', 'n:docker'])).toMatchObject({ ok: true, changed: 1 })
    const [live, draft] = await Promise.all([payload.findByID({ collection: 'projects', id: other, depth: 0 }), payload.findByID({ collection: 'projects', id: other, depth: 0, draft: true })])
    expect([live._status, live.skills ?? [], live.stack ?? [], draft._status, draft.skills, draft.stack]).toEqual(['published', [], [], 'draft', [id.sql], [id.docker]])

    expect(await takeWay(payload, signedIn, 'n:course', 1)).toMatchObject({ ok: false })
    expect(await takeWay(payload, signedIn, 'n:course', 0)).toMatchObject({ ok: true })
    const [before, after] = await Promise.all([payload.findByID({ collection: 'credentials', id: course, depth: 0 }), payload.findByID({ collection: 'credentials', id: course, depth: 0, draft: true })])
    expect([before.status, after.status, after.completedOn ?? null, after._status]).toEqual(['completed', 'in-progress', null, 'draft'])
  })

  it('does not ask again what he settled, until he wants it', async () => {
    const [first] = await all()
    expect(await settlePrepared(payload, signedIn, [first.id])).toMatchObject({ ok: true, changed: 1 })
    expect((await all()).some(({ id: name }) => name === first.id)).toBe(false)
    expect(await askAgain(payload, signedIn)).toMatchObject({ ok: true })
    expect((await all()).some(({ id: name }) => name === first.id)).toBe(true)
  })
})
