import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { bringBack, countFresh, forget, readPast, seenPast } from '@/admin/chronicle-store'
import { beginChronicle } from '@/server/chronicle'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// What was public, and when (ADR-0048): written with each change of what a
// visitor can read, never for what stayed private, and read by him alone.

let payload: Payload
let signedIn: Headers
let user: Parameters<typeof readPast>[1]
const nobody = new Headers()
const open = { visibility: 'public', verification: 'unverified', _status: 'published' }

beforeAll(async () => {
  payload = await startTestPayload()
  await payload.create({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } as never })
  const { token } = await payload.login({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } })
  signedIn = new Headers({ Authorization: `JWT ${token}` })
  user = (await payload.auth({ headers: signedIn })).user as typeof user
})
afterAll(() => stopTestPayload(payload))

const entriesOf = async (record: string) => (await payload.find({ collection: 'chronicle', where: { record: { equals: record } }, sort: 'id', pagination: false, ...quiet })).docs
const whatOf = async (record: string) => (await entriesOf(record)).map(({ what }) => what)
const note = async (title: string, over = {}) => Number((await payload.create({ collection: 'notes', data: { ...open, title, slug: title.toLowerCase().replaceAll(' ', '-'), summary: 'First words.', ...over } as never, ...quiet, draft: '_status' in over })).id)

describe('what was public', () => {
  it('writes down what appears, changes and goes, and no draft in between', async () => {
    const id = await note('A note', { internalNotes: 'Only mine.' })
    const update = (data: object, draft = false) => payload.update({ collection: 'notes', id, data: data as never, draft, ...quiet })
    await update({ summary: 'A draft nobody reads.', _status: 'draft' }, true)
    expect(await whatOf(`notes:${id}`)).toEqual(['shown'])
    await update({ summary: 'Second words.', _status: 'published' })
    await update({ internalNotes: 'Other notes.', _status: 'published' })
    await update({ visibility: 'private', _status: 'published' })
    const entries = await entriesOf(`notes:${id}`)
    expect(entries.map(({ what }) => what)).toEqual(['shown', 'changed', 'withdrawn'])
    expect(entries.map(({ said }) => (said as { summary?: string } | null)?.summary ?? null)).toEqual(['First words.', 'Second words.', null])
    expect(JSON.stringify(entries)).not.toMatch(/Only mine|Other notes|A draft nobody/)
  })

  it('writes nothing for a record that was never public', async () => {
    const id = await note('Private note', { visibility: 'private' })
    await payload.update({ collection: 'notes', id, data: { summary: 'Private still.', _status: 'published' }, ...quiet })
    await payload.delete({ collection: 'notes', id, ...quiet })
    expect(await whatOf(`notes:${id}`)).toEqual([])
  })

  it('writes that a deleted record is gone, and a page of the site', async () => {
    const id = await note('Gone soon')
    await payload.delete({ collection: 'notes', id, ...quiet })
    expect(await whatOf(`notes:${id}`)).toEqual(['shown', 'withdrawn'])
    await payload.updateGlobal({ slug: 'contact', data: { metaDescription: 'How to reach him.', _status: 'published' } as never, ...quiet })
    expect(await whatOf('global:contact')).toEqual(['shown'])
  })

  it('is read by nobody else, and written by nobody', async () => {
    await expect(payload.find({ collection: 'chronicle', overrideAccess: false })).rejects.toThrow()
    await expect(payload.create({ collection: 'chronicle', user, overrideAccess: false, data: { record: 'notes:1', title: 'x', what: 'shown', at: new Date().toISOString() } })).rejects.toThrow()
    for (const answer of [await bringBack(payload, nobody, 1), await forget(payload, nobody, 1), await seenPast(payload, nobody)]) expect(answer).toEqual({ ok: false, says: 'Log in first.' })
  })

  it('tells what changed in words, and what is new since he looked', async () => {
    await seenPast(payload, signedIn)
    expect((await countFresh(payload, user)).count).toBe(0)
    const id = await note('Seen')
    await payload.update({ collection: 'notes', id, data: { summary: 'Better words.', _status: 'published' }, ...quiet })
    const { entries } = await readPast(payload, user, { record: `notes:${id}`, before: null })
    expect(entries.map(({ what, past, fresh }) => [what, past, fresh])).toEqual([['changed', false, true], ['shown', true, true]])
    expect(entries[0].changes).toEqual([expect.objectContaining({ field: 'summary', before: 'First words.', after: 'Better words.' })])
    expect((await countFresh(payload, user)).count).toBe(2)
  })

  it('brings a past version back as a draft, and never makes a private record public', async () => {
    const id = await note('Came back')
    await payload.update({ collection: 'notes', id, data: { title: 'New title', slug: 'new-address', summary: 'New words.', visibility: 'private', _status: 'published' }, ...quiet })
    const [first] = await entriesOf(`notes:${id}`)
    expect(await bringBack(payload, signedIn, first.id)).toMatchObject({ ok: true })
    const read = (draft: boolean) => payload.findByID({ collection: 'notes', id, draft, ...quiet })
    expect(await read(true)).toMatchObject({ title: 'Came back', summary: 'First words.', slug: 'new-address', visibility: 'private', _status: 'draft' })
    expect(await read(false)).toMatchObject({ title: 'New title', summary: 'New words.', visibility: 'private', _status: 'published' })
    expect(await whatOf(`notes:${id}`)).toEqual(['shown', 'withdrawn'])
    expect(await bringBack(payload, signedIn, 'x')).toMatchObject({ ok: false })
  })

  it('forgets one version for good, and leaves the record alone', async () => {
    const id = await note('Said too much')
    await payload.update({ collection: 'notes', id, data: { summary: 'Less.', _status: 'published' }, ...quiet })
    const [first] = await entriesOf(`notes:${id}`)
    expect(await forget(payload, signedIn, first.id)).toMatchObject({ ok: true })
    expect((await entriesOf(`notes:${id}`)).map(({ said }) => (said as { summary: string }).summary)).toEqual(['Less.'])
    expect(await payload.findByID({ collection: 'notes', id, ...quiet })).toMatchObject({ summary: 'Less.', _status: 'published' })
  })

  it('begins with what the kept versions know, once', async () => {
    const id = await note('Older than the chronicle')
    await payload.update({ collection: 'notes', id, data: { visibility: 'private', _status: 'published' }, ...quiet })
    await payload.update({ collection: 'notes', id, data: { visibility: 'public', summary: 'Back again.', _status: 'published' }, ...quiet })
    await payload.delete({ collection: 'chronicle', where: { record: { equals: `notes:${id}` } }, ...quiet })
    const answer = await beginChronicle(payload)
    expect(answer.records).toBeGreaterThanOrEqual(1)
    expect(await whatOf(`notes:${id}`)).toEqual(['shown', 'withdrawn', 'shown'])
    expect(await beginChronicle(payload)).toEqual({ records: 0, entries: 0 })
  })
})
