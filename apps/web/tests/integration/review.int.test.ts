import { randomBytes } from 'node:crypto'

import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { listReviewQueue, publishFromQueue } from '@/admin/review'

import { anonymousRest, quiet, startTestPayload, stopTestPayload } from './helpers'

// P2-03 section 1.4: the review queue's publish action. It authenticates the
// request headers itself, acts only on items in the user's queue, and runs
// every write as that user with overrideAccess: false.

let payload: Payload
let headers: Headers
let userId: number
let inquiryId: number
const ids: Record<'draftA' | 'draftB' | 'publishedP' | 'draftNote', number> = { draftA: 0, draftB: 0, publishedP: 0, draftNote: 0 }

const key = (collection: string, id: number) => `c:${collection}:${id}`

/** The latest version of a document, draft or not, read past access control (test assertions only). */
async function latest(collection: 'projects' | 'notes', id: number) {
  const { docs } = await payload.find({ collection, where: { id: { equals: id } }, draft: true, depth: 0, limit: 1, overrideAccess: true })
  return docs[0] as unknown as Record<string, unknown>
}

const project = (title: string) => ({
  title,
  slug: title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'),
  gallery: 'collection' as const,
  tier: 'standard' as const,
  status: 'prototype' as const,
  verification: 'unverified' as const,
})

beforeAll(async () => {
  payload = await startTestPayload()

  // A throwaway user, through the Local API (Users refuse every other create).
  const email = 'review-test@example.invalid'
  const password = randomBytes(18).toString('base64url')
  userId = (await payload.create({ collection: 'users', data: { email, password } })).id
  const { token } = await payload.login({ collection: 'users', data: { email, password } })
  headers = new Headers({ Authorization: `JWT ${token}` })

  ids.draftA = (await payload.create({ collection: 'projects', draft: true, data: { ...project('Draft A'), visibility: 'private', _status: 'draft' }, ...quiet })).id
  ids.draftB = (await payload.create({ collection: 'projects', draft: true, data: { ...project('Draft B'), visibility: 'private', _status: 'draft' }, ...quiet })).id
  ids.publishedP = (
    await payload.create({ collection: 'projects', data: { ...project('Published P'), visibility: 'private', _status: 'published' }, ...quiet })
  ).id
  ids.draftNote = (
    await payload.create({ collection: 'notes', draft: true, data: { title: 'Draft Note', slug: 'draft-note', visibility: 'public', _status: 'draft' }, ...quiet })
  ).id
  await payload.updateGlobal({ slug: 'profile', draft: true, data: { name: 'Draft Profile Name (test)' }, ...quiet })
  inquiryId = (
    await payload.create({
      collection: 'inquiries',
      data: { name: 'Test Sender', email: 'sender@example.invalid', inquiryType: 'other', message: 'A test message.' },
    })
  ).id
})

afterAll(async () => {
  await stopTestPayload(payload)
})

describe('the review queue', () => {
  it('lists every document whose latest version is a draft, and nothing published', async () => {
    const user = (await payload.auth({ headers })).user
    expect(user).toBeTruthy()
    const keys = (await listReviewQueue(payload, user!)).map((item) => item.key)
    expect(keys).toEqual(expect.arrayContaining([key('projects', ids.draftA), key('projects', ids.draftB), key('notes', ids.draftNote), 'g:profile']))
    expect(keys).not.toContain(key('projects', ids.publishedP))
    expect(keys).not.toContain('g:site-settings')
  })
})

describe('publishFromQueue', () => {
  it('refuses an unauthenticated call and changes nothing', async () => {
    for (const anonymous of [new Headers(), new Headers({ Authorization: 'JWT not-a-token' })]) {
      const outcome = await publishFromQueue(payload, { headers: anonymous, keys: [key('projects', ids.draftA), 'g:profile'], mode: 'publish' })
      expect(outcome).toMatchObject({ ok: false, reason: 'unauthenticated' })
    }
    expect(await latest('projects', ids.draftA)).toMatchObject({ _status: 'draft', visibility: 'private' })
    expect(await payload.findGlobal({ slug: 'profile', draft: true, overrideAccess: true })).toMatchObject({ _status: 'draft' })
  })

  it('refuses an unknown action and changes nothing', async () => {
    const outcome = await publishFromQueue(payload, { headers, keys: [key('projects', ids.draftA)], mode: 'delete' })
    expect(outcome).toMatchObject({ ok: false, reason: 'invalid-request' })
    expect(await latest('projects', ids.draftA)).toMatchObject({ _status: 'draft' })
  })

  it('never touches Users, Media, Inquiries or an id that is not in the queue', async () => {
    const refused = [key('users', userId), key('inquiries', inquiryId), key('media', 1), key('projects', ids.publishedP), key('projects', 999_999), 'g:users']
    const outcome = await publishFromQueue(payload, { headers, keys: refused, mode: 'publish-public' })
    expect(outcome).toMatchObject({ ok: true, succeeded: [] })
    if (!outcome.ok) throw new Error('unreachable')
    expect(outcome.failed.map((item) => item.key).sort()).toEqual([...refused].sort())
    expect(await latest('projects', ids.publishedP)).toMatchObject({ _status: 'published', visibility: 'private' })
    const inquiry = await payload.findByID({ collection: 'inquiries', id: inquiryId, overrideAccess: true })
    expect(inquiry.handled ?? false).toBe(false)
    expect(await payload.findByID({ collection: 'users', id: userId, overrideAccess: true })).toBeTruthy()
  })

  it('"Publish" first publishes only the selected private draft and keeps it private', async () => {
    const outcome = await publishFromQueue(payload, { headers, keys: [key('projects', ids.draftA)], mode: 'publish' })
    expect(outcome).toEqual({ ok: true, succeeded: [{ key: key('projects', ids.draftA), title: 'Draft A' }], failed: [] })
    expect(await latest('projects', ids.draftA)).toMatchObject({ _status: 'published', visibility: 'private' })
    expect(await payload.findByID({ collection: 'projects', id: ids.draftA, draft: false, overrideAccess: true })).toMatchObject({ _status: 'published', visibility: 'private' })
    expect(await latest('projects', ids.draftB)).toMatchObject({ _status: 'draft', visibility: 'private' })
    expect(await latest('notes', ids.draftNote)).toMatchObject({ _status: 'draft' })
  })

  it('"Publish as public" publishes a private draft as public', async () => {
    const outcome = await publishFromQueue(payload, { headers, keys: [key('projects', ids.draftB)], mode: 'publish-public' })
    expect(outcome).toMatchObject({ ok: true, failed: [] })
    expect(await latest('projects', ids.draftB)).toMatchObject({ _status: 'published', visibility: 'public' })
    expect(await payload.findByID({ collection: 'projects', id: ids.draftB, draft: false, overrideAccess: true })).toMatchObject({ _status: 'published', visibility: 'public' })
    expect(await latest('notes', ids.draftNote)).toMatchObject({ _status: 'draft' })
  })

  it('publishes the newer draft of a published document', async () => {
    await payload.update({ collection: 'projects', id: ids.publishedP, draft: true, data: { title: 'Published P (revised)' }, ...quiet })
    const outcome = await publishFromQueue(payload, { headers, keys: [key('projects', ids.publishedP)], mode: 'publish' })
    expect(outcome).toMatchObject({ ok: true, failed: [] })
    const live = await payload.findByID({ collection: 'projects', id: ids.publishedP, draft: false, overrideAccess: true })
    expect(live).toMatchObject({ title: 'Published P (revised)', _status: 'published', visibility: 'private' })
  })

  it.each([
    { liveVisibility: 'private', draftVisibility: 'public', anonymousStatus: 404 },
    { liveVisibility: 'public', draftVisibility: 'private', anonymousStatus: 200 },
  ] as const)('plain Publish keeps $liveVisibility live visibility with a $draftVisibility draft', async ({ liveVisibility, draftVisibility, anonymousStatus }) => {
    const title = `Divergent ${liveVisibility}`
    const { id } = await payload.create({ collection: 'projects', data: { ...project(title), visibility: liveVisibility, _status: 'published' }, ...quiet })
    await payload.update({ collection: 'projects', id, draft: true, data: { title: `${title} revised`, visibility: draftVisibility }, ...quiet })
    expect(await latest('projects', id)).toMatchObject({ _status: 'draft', visibility: draftVisibility })
    expect(await payload.findByID({ collection: 'projects', id, draft: false, overrideAccess: true })).toMatchObject({ _status: 'published', visibility: liveVisibility })

    const outcome = await publishFromQueue(payload, { headers, keys: [key('projects', id)], mode: 'publish' })
    expect(outcome).toEqual({ ok: true, succeeded: [{ key: key('projects', id), title: `${title} revised` }], failed: [] })
    expect(await payload.findByID({ collection: 'projects', id, draft: false, overrideAccess: true })).toMatchObject({ title: `${title} revised`, _status: 'published', visibility: liveVisibility })
    const anonymous = await anonymousRest(`/projects/${id}?depth=0`)
    expect(anonymous.status).toBe(anonymousStatus)
    if (liveVisibility === 'private') expect(JSON.stringify(anonymous.body)).not.toContain(title)
  })

  it('refuses an item when its live version cannot be read and continues the batch', async () => {
    const { id } = await payload.create({ collection: 'projects', data: { ...project('Unreadable Live'), visibility: 'private', _status: 'published' }, ...quiet })
    await payload.update({ collection: 'projects', id, draft: true, data: { visibility: 'public' }, ...quiet })
    const other = await payload.create({ collection: 'projects', draft: true, data: { ...project('Other Draft'), visibility: 'private' }, ...quiet })
    const findByID = payload.findByID.bind(payload)
    const read = vi.spyOn(payload, 'findByID').mockImplementation(async (options) => {
      if (options.collection === 'projects' && options.id === id && options.draft === false) {
        throw new Error('Synthetic live read failure')
      }
      return findByID(options)
    })
    try {
      const outcome = await publishFromQueue(payload, { headers, keys: [key('projects', id), key('projects', other.id)], mode: 'publish' })
      expect(outcome).toEqual({
        ok: true,
        succeeded: [{ key: key('projects', other.id), title: 'Other Draft' }],
        failed: [{ key: key('projects', id), title: 'Unreadable Live', reason: 'live-visibility-unavailable' }],
      })
      expect(read).toHaveBeenCalledWith(expect.objectContaining({ collection: 'projects', id, draft: false, overrideAccess: false, user: expect.objectContaining({ id: userId }) }))
    } finally {
      read.mockRestore()
    }
    expect(await latest('projects', id)).toMatchObject({ _status: 'draft', visibility: 'public' })
    expect(await payload.findByID({ collection: 'projects', id, draft: false, overrideAccess: true })).toMatchObject({ _status: 'published', visibility: 'private' })
    expect(await payload.findByID({ collection: 'projects', id: other.id, draft: false, overrideAccess: true })).toMatchObject({ _status: 'published', visibility: 'private' })
  })

  it('a global publishes with "Publish", without a visibility field, and refuses "Publish as public"', async () => {
    const refused = await publishFromQueue(payload, { headers, keys: ['g:profile'], mode: 'publish-public' })
    expect(refused).toMatchObject({ ok: true, succeeded: [], failed: [{ key: 'g:profile' }] })
    expect(await payload.findGlobal({ slug: 'profile', draft: true, overrideAccess: true })).toMatchObject({ _status: 'draft' })

    const outcome = await publishFromQueue(payload, { headers, keys: ['g:profile'], mode: 'publish' })
    expect(outcome).toEqual({ ok: true, succeeded: [{ key: 'g:profile', title: 'Profile' }], failed: [] })
    const profile = (await payload.findGlobal({ slug: 'profile', draft: false, overrideAccess: true })) as unknown as Record<string, unknown>
    expect(profile).toMatchObject({ _status: 'published', name: 'Draft Profile Name (test)' })
    expect(profile).not.toHaveProperty('visibility')
  })

  it('reports each item of a mixed selection', async () => {
    const outcome = await publishFromQueue(payload, {
      headers,
      keys: [key('notes', ids.draftNote), key('projects', ids.draftA), key('users', userId)],
      mode: 'publish',
    })
    if (!outcome.ok) throw new Error('expected ok')
    expect(outcome.succeeded.map((item) => item.key)).toEqual([key('notes', ids.draftNote)])
    expect(outcome.failed.map((item) => item.key)).toEqual([key('projects', ids.draftA), key('users', userId)])
  })
})
