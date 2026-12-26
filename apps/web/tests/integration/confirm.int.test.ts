import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { addSubject, confirmSkills, reopen, saveMet } from '@/admin/confirm-store'
import { CONFIRMED, readPreference } from '@/admin/preferences'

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
})
