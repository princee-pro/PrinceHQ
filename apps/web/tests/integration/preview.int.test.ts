import type { Payload, TypedUser } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getPreviewSummary, listProjects } from '@/server/public-data'
import { previewReader } from '@/server/preview'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0022 against the real access rules: what the owner's preview reads, and
// that nothing changes for anyone else.

const LIVE = { gallery: 'collection', tier: 'standard', visibility: 'public', verification: 'unverified', _status: 'published' } as const
let payload: Payload
let user: TypedUser
let hidden: number

beforeAll(async () => {
  payload = await startTestPayload()
  user = { ...(await payload.create({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } as never })), collection: 'users' } as TypedUser
  const open = await payload.create({ collection: 'projects', data: { ...LIVE, title: 'As published', slug: 'open' } as never, ...quiet })
  await payload.update({ collection: 'projects', id: open.id, draft: true, data: { title: 'As it will be', _status: 'draft' } as never, ...quiet })
  hidden = Number((await payload.create({ collection: 'projects', data: { ...LIVE, title: 'Private', slug: 'hidden', visibility: 'private' } as never, ...quiet })).id)
})

afterAll(() => stopTestPayload(payload))

const titles = async (focus: number | null) => {
  const reader = previewReader(payload, { user, focus: focus === null ? null : { collection: 'projects', id: focus }, slug: focus === null ? null : 'hidden' })
  const { docs } = await reader.find({ collection: 'projects', overrideAccess: false, draft: false, sort: 'slug', where: { slug: { exists: true } } })
  return docs.map((doc) => [doc.title, doc.visibility, doc._status])
}

describe('the owner’s preview (ADR-0022)', () => {
  it('reads the waiting change, and keeps a private record out', async () => {
    expect(await titles(null)).toEqual([['As it will be', 'public', 'published']])
  })

  it('adds the one private record that was asked for', async () => {
    expect(await titles(hidden)).toEqual([['Private', 'public', 'published'], ['As it will be', 'public', 'published']])
  })

  it('asks the database the same question once in a request, and again in the next', async () => {
    let asked = 0
    const counting = { ...payload, find: ((options: Parameters<Payload['find']>[0]) => ((asked += 1), payload.find(options))) as Payload['find'] } as Payload
    const question = (slug: string) => ({ collection: 'projects' as const, overrideAccess: false, draft: false, sort: 'slug', where: { slug: { equals: slug } } })
    const request = () => previewReader(counting, { user, focus: null, slug: null })
    const reader = request()
    const [one, two] = await Promise.all([reader.find(question('open')), reader.find(question('open'))])
    expect([asked, one.docs[0].title, two.docs[0].title]).toEqual([1, 'As it will be', 'As it will be'])
    await reader.find(question('other'))
    await request().find(question('open'))
    expect(asked).toBe(3)
  })

  it('does not write anything, and visitors keep the published page', async () => {
    expect((await listProjects()).map((project) => project.title)).toEqual(['As published'])
    expect((await payload.findByID({ collection: 'projects', id: hidden, depth: 0 })).visibility).toBe('private')
  })

  it('does not exist outside a request of the owner', async () => {
    expect(await getPreviewSummary()).toBeNull()
  })
})
