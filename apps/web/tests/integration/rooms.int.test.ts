import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getRoom, listRooms, listSearchIndex, searchPublicRecords } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0021: a page of a room is public only while it and its project are, the
// search finds it by its own words, and nothing else learns that it exists.

const LIVE = { _status: 'published', visibility: 'public', verification: 'unverified' } as const
let payload: Payload
let open: number

const layers = (plain: string) => [{ blockType: 'layers', heading: 'Layers', items: [{ name: 'Layer', plain, technical: 'needlework inside', refuses: 'guess.' }] }]
const create = (collection: string, data: Record<string, unknown>) => payload.create({ collection: collection as 'rooms', data: data as never, ...quiet }) as unknown as Promise<{ id: number }>

beforeAll(async () => {
  payload = await startTestPayload()
  const project = { gallery: 'collection', tier: 'standard', nature: 'research', ...LIVE }
  open = (await create('projects', { ...project, title: 'Open project', slug: 'open-project' })).id
  const hidden = (await create('projects', { ...project, title: 'Hidden project', slug: 'hidden-project', visibility: 'private' })).id
  await create('rooms', { ...LIVE, title: 'Second page', slug: 'second', order: 2, project: open, blocks: layers('Plain words.') })
  await create('rooms', { ...LIVE, title: 'First page', navLabel: 'First', slug: 'first', order: 1, project: open, state: 'works', searchTerms: 'findable', blocks: [] })
  await create('rooms', { ...LIVE, title: 'Private page', slug: 'private', project: open, visibility: 'private', blocks: layers('secretword') })
  await create('rooms', { ...LIVE, title: 'Draft page', slug: 'draft', project: open, _status: 'draft', blocks: layers('secretword') })
  await create('rooms', { ...LIVE, title: 'Page of a hidden project', slug: 'first', project: hidden, blocks: layers('secretword') })
})

afterAll(() => stopTestPayload(payload))

describe('the pages of a project (ADR-0021)', () => {
  it('lists the public ones in the owner’s order, with the name for the tabs', async () => {
    expect((await listRooms('open-project')).map((room) => [room.slug, room.label])).toEqual([['first', 'First'], ['second', 'Second page']])
  })

  it('gives no page of a private project, no private page and no draft', async () => {
    expect((await listRooms()).map((room) => room.title)).toEqual(['First page', 'Second page'])
    for (const [project, slug] of [['hidden-project', 'first'], ['open-project', 'private'], ['open-project', 'draft'], ['open-project', '../first']]) expect(await getRoom(project, slug)).toBeNull()
    expect((await getRoom('open-project', 'second'))?.blocks).toMatchObject([{ type: 'layers', items: [{ name: 'Layer', plain: 'Plain words.', refuses: 'guess.' }] }])
  })

  it('refuses a second page with the same address in one project', async () => {
    await expect(create('rooms', { ...LIVE, title: 'Again', slug: 'first', project: open, blocks: [] })).rejects.toThrow()
  })

  it('is found by its own words, under its project’s kind, and connected to its neighbours', async () => {
    const entry = (await listSearchIndex()).find(({ url }) => url === '/projects/open-project/first')
    expect(entry).toMatchObject({ title: 'First page', group: 'research', note: 'Open project', links: expect.arrayContaining([{ label: 'Also in Open project', items: [{ title: 'Its first page', url: '/projects/open-project' }, { title: 'Second page', url: '/projects/open-project/second' }] }]) })
    expect((await searchPublicRecords('needlework')).results.map(({ url }) => url)).toEqual(['/projects/open-project/second'])
    expect((await searchPublicRecords('secretword')).results).toEqual([])
    expect(JSON.stringify(await listSearchIndex())).not.toMatch(/Private page|Draft page|hidden/i)
  })
})
