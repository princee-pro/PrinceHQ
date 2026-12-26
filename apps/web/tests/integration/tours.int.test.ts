import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getMenu, listSearchIndex, listTours } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0038 against the real access rules: a tour never leads to a page a
// visitor cannot open, and a private tour is nowhere.

const LIVE = { _status: 'published', visibility: 'public', verification: 'unverified' } as const
let payload: Payload

const tour = (slug: string, data: Record<string, unknown>) =>
  payload.create({ collection: 'tours', data: { ...LIVE, title: `Tour ${slug}`, slug, question: 'Why?', ...data } as never, ...quiet })

beforeAll(async () => {
  payload = await startTestPayload()
  for (const [slug, visibility] of [['open', 'public'], ['closed', 'private']]) await payload.create({ collection: 'pages', data: { ...LIVE, title: `Page ${slug}`, slug, place: 'about', visibility } as never, ...quiet })
  await tour('one', { stops: [{ address: '/open', say: 'Here.', short: true }, { address: '/closed', say: 'A secret sentence.' }, { address: '/about', title: 'Me', say: 'There.' }], next: 'cv' })
  await tour('lost', { stops: [{ address: '/closed', say: 'Nothing left.' }] })
  await tour('hidden', { visibility: 'private', stops: [{ address: '/open', say: 'Private words.' }] })
})
afterAll(() => stopTestPayload(payload))

describe('guided tours (ADR-0038)', () => {
  it('leave out a stop whose page is private, and a tour that has none left', async () => {
    const tours = await listTours()
    expect(tours.map(({ slug }) => slug)).toEqual(['one'])
    expect(tours[0].stops.map(({ href, title }) => [href, title])).toEqual([['/open', 'Page open'], ['/about', 'Me']])
    expect(tours[0].next).toEqual({ label: 'Read my CV', href: '/cv' })
    expect(JSON.stringify([tours, await listSearchIndex()])).not.toMatch(/secret|Private words|closed|Tour hidden/)
  })

  it('stand in the menu while there is one', async () => {
    expect((await getMenu()).navigation.more.find(({ key }) => key === 'tours')?.href).toBe('/tours')
  })

  it('refuse a stop that is not a page of this site', async () => {
    for (const address of ['https://example.org', '/admin', 'about', '/about?x=1']) await expect(tour('bad', { stops: [{ address, say: 'x' }] })).rejects.toThrow()
    await expect(tour('bad', { stops: [{ address: '/about', part: '"><b>', say: 'x' }] })).rejects.toThrow()
  })
})
