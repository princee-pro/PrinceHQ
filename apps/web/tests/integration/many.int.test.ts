import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { applyMany, compareTwo, listOperations, planMany, saveViews, takeBack } from '@/admin/many-store'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// One change to many records (ADR-0044): looked at first, always a draft,
// taken back with one press, and nothing for anybody who is not signed in.

let payload: Payload
let signedIn: Headers
const nobody = new Headers()
const id = { python: 0, live: 0, waiting: 0, draft: 0, note: 0 }

beforeAll(async () => {
  payload = await startTestPayload()
  await payload.create({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } as never })
  const { token } = await payload.login({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } })
  signedIn = new Headers({ Authorization: `JWT ${token}` })
  const open = { visibility: 'public', verification: 'unverified', _status: 'published' }
  id.python = Number((await payload.create({ collection: 'skills', data: { ...open, name: 'Python', slug: 'python', discipline: 'software-engineering' } as never, ...quiet })).id)
  const course = (title: string, over = {}) => payload.create({ collection: 'credentials', data: { ...open, title, slug: title.toLowerCase(), kind: 'single', status: 'completed', ...over } as never, ...quiet, draft: 'draft' in over })
  id.live = Number((await course('One')).id)
  id.waiting = Number((await course('Two')).id)
  await payload.update({ collection: 'credentials', id: id.waiting, draft: true, data: { narrative: 'A draft that waits.', _status: 'draft' }, ...quiet })
  id.draft = Number((await payload.create({ collection: 'credentials', draft: true, data: { visibility: 'private', verification: 'unverified', title: 'Three', slug: 'three', kind: 'single', status: 'in-progress', _status: 'draft' } as never, ...quiet })).id)
  id.note = Number((await payload.create({ collection: 'notes', data: { ...open, title: 'A note', slug: 'a-note', summary: 'Words.' } as never, ...quiet })).id)
})
afterAll(() => stopTestPayload(payload))

const keys = () => [`credentials:${id.live}`, `credentials:${id.waiting}`, `credentials:${id.draft}`, `notes:${id.note}`]
const add = () => ({ field: 'skills', way: 'add', values: [id.python] })
const read = async (which: number, draft: boolean) => payload.findByID({ collection: 'credentials', id: which, depth: 0, draft, overrideAccess: true })
const plan = async (change: unknown = add()) => {
  const answer = await planMany(payload, signedIn, keys(), change)
  if (!answer.ok) throw new Error(answer.says)
  return answer
}
const versions = async () => (await payload.countVersions({ collection: 'credentials' })).totalDocs

describe('many at once', () => {
  it('refuses anybody who is not signed in, and any change that is not offered', async () => {
    for (const answer of [await planMany(payload, nobody, keys(), add()), await applyMany(payload, nobody, [{ key: keys()[0] }], add()), await takeBack(payload, nobody, 1), await compareTwo(payload, nobody, keys().slice(0, 2)), await saveViews(payload, nobody, (views) => views)]) expect(answer).toEqual({ ok: false, says: 'Log in first.' })
    for (const change of [{ field: 'visibility', way: 'set', value: 'public' }, { field: '_status', way: 'set', value: 'published' }]) expect(await planMany(payload, signedIn, keys(), change)).toMatchObject({ ok: false })
    expect(await planMany(payload, signedIn, ['users:1'], add())).toMatchObject({ ok: false })
  })

  it('shows what it would do, and writes nothing', async () => {
    const before = await versions()
    const { says, rows } = await plan()
    expect(says).toBe('Added to skills: Python')
    expect(rows.map(({ title, visible, state, after, skip }) => [title, visible, state, after, skip !== null])).toEqual([['One', true, 'published', 'Python', false], ['Two', true, 'changed', 'Python', false], ['Three', false, 'draft', 'Python', false], ['A note', true, 'published', null, true]])
    expect(await versions()).toBe(before)
  })

  it('writes drafts, publishes nothing, and takes all of it back', async () => {
    const { rows } = await plan()
    const first = await applyMany(payload, signedIn, rows.slice(0, 1).map(({ key, stamp }, index) => ({ key, stamp, index })), add())
    if (!first.ok) throw new Error(first.says)
    // A large selection comes in parts, and stays one change.
    const second = await applyMany(payload, signedIn, rows.slice(1).map(({ key, stamp }, index) => ({ key, stamp, index })), add(), first.operation)
    expect(second).toMatchObject({ ok: true, operation: first.operation, written: ['Two', 'Three'], left: [{ title: 'A note' }] })
    for (const which of [id.live, id.waiting]) expect([(await read(which, false)).skills ?? [], (await read(which, false))._status, (await read(which, true)).skills]).toEqual([[], 'published', [id.python]])
    expect((await read(id.waiting, true)).narrative).toBe('A draft that waits.')
    expect([(await read(id.draft, true))._status, (await read(id.draft, true)).visibility]).toEqual(['draft', 'private'])

    // Changed by hand since: that one is left alone.
    await payload.update({ collection: 'credentials', id: id.draft, draft: true, data: { skills: [], _status: 'draft' }, ...quiet })
    expect(await takeBack(payload, signedIn, first.operation)).toMatchObject({ ok: true, written: ['One', 'Two'], left: [{ title: 'Three' }] })
    // It had no draft before, and has none now.
    expect([(await read(id.live, true))._status, (await read(id.live, true)).skills ?? []]).toEqual(['published', []])
    expect([(await read(id.waiting, true))._status, (await read(id.waiting, true)).narrative, (await read(id.waiting, false)).narrative ?? null]).toEqual(['draft', 'A draft that waits.', null])
    expect(await takeBack(payload, signedIn, first.operation)).toMatchObject({ ok: false })
    const { user } = await payload.auth({ headers: signedIn })
    expect(await listOperations(payload, user as never)).toMatchObject([{ id: first.operation, says: 'Added to skills: Python', undoneAt: expect.any(String), records: [{ title: 'One' }, { title: 'Two' }, { title: 'Three' }] }])
  })

  it('leaves alone what was changed after he looked', async () => {
    const { rows } = await plan()
    await new Promise((resolve) => setTimeout(resolve, 5))
    await payload.update({ collection: 'credentials', id: id.live, draft: true, data: { narrative: 'Written meanwhile.', _status: 'draft' }, ...quiet })
    expect(await applyMany(payload, signedIn, [{ key: rows[0].key, stamp: rows[0].stamp, index: 0 }], add())).toMatchObject({ ok: true, operation: null, written: [], left: [{ title: 'One', why: 'It was changed since you looked.' }] })
  })

  it('is never public', async () => {
    await expect(payload.find({ collection: 'operations', overrideAccess: false })).rejects.toThrow()
  })

  it('compares two of one kind', async () => {
    expect(await compareTwo(payload, signedIn, [`credentials:${id.live}`, `notes:${id.note}`])).toMatchObject({ ok: false })
    const answer = await compareTwo(payload, signedIn, [`credentials:${id.live}`, `credentials:${id.draft}`])
    expect(answer).toMatchObject({ ok: true, titles: ['One', 'Three'] })
    expect(answer.ok ? answer.changes.map(({ field }) => field) : []).toEqual(expect.arrayContaining(['title', 'status', 'visibility']))
  })

  it('keeps the lists of one person', async () => {
    const view = { id: 'a', name: 'Mine', workspace: 'record', query: '', kind: null, state: 'all', order: 'title', keys: keys() }
    expect(await saveViews(payload, signedIn, (views) => [...views, view])).toMatchObject({ ok: true, views: [view] })
    expect(await saveViews(payload, signedIn, (views) => views.filter((one) => one.id !== 'a'))).toEqual({ ok: true, views: [] })
  })
})
