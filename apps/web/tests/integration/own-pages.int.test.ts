import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getMenu, listOwnPages, listOwnPagesInFull, listSearchIndex, searchPublicRecords } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0035 against the real access rules: which pages of the owner's exist for
// a visitor, where a link to them stands, and what the form refuses.

const LIVE = { _status: 'published', visibility: 'public', verification: 'unverified' } as const
let payload: Payload
const ids: Record<string, number> = {}

const words = (body: string) => [{ blockType: 'principles', heading: 'Words', items: [{ statement: 'One', rationale: body }] }]
async function page(slug: string, data: Record<string, unknown>) {
  ids[slug] = Number((await payload.create({ collection: 'pages', data: { ...LIVE, title: `Page ${slug}`, slug, ...data } as never, ...quiet })).id)
}

beforeAll(async () => {
  payload = await startTestPayload()
  await page('now', { place: 'about', navLabel: 'Now', lede: 'What I am doing.', order: 2, blocks: words('needlework') })
  await page('hire', { place: 'header', order: 1 })
  await page('legal', { place: 'footer' })
  await page('quiet', { place: 'nowhere', searchTerms: 'whisper' })
  await page('closed', { place: 'about', visibility: 'private', blocks: words('secretword') })
  await page('last-year', { parent: ids.now })
  await page('under-closed', { parent: ids.closed, blocks: words('secretword') })
})
afterAll(() => stopTestPayload(payload))

describe('pages of the owner’s (ADR-0035)', () => {
  it('exist while they are public, and while the page above them is', async () => {
    expect((await listOwnPages()).map(({ href }) => href).sort()).toEqual(['/hire', '/legal', '/now', '/now/last-year', '/quiet'])
    expect((await listOwnPagesInFull()).find(({ slug }) => slug === 'now')?.blocks).toMatchObject([{ type: 'principles' }])
    expect(JSON.stringify([await listOwnPagesInFull(), await listSearchIndex()])).not.toMatch(/secretword|closed/)
  })

  it('stand where he put them, and once', async () => {
    const menu = await getMenu()
    expect(menu.navigation.header.at(-1)).toMatchObject({ href: '/hire' })
    expect(menu.navigation.more.find(({ parent, key }) => parent === 'about' && key.startsWith('own:'))).toMatchObject({ label: 'Now', href: '/now', note: 'What I am doing.' })
    expect(menu.foot.map(({ href }) => href)).toEqual(['/legal'])
    const index = await listSearchIndex()
    expect(index.filter(({ url }) => url === '/now')).toHaveLength(1)
    expect(index.find(({ url }) => url === '/now')?.links).toEqual([{ label: 'More on this', items: [{ title: 'Page last-year', url: '/now/last-year' }] }])
  })

  it('are found by their own words', async () => {
    const found = async (query: string) => JSON.stringify(await searchPublicRecords(query))
    expect(await found('needlework')).toContain('/now')
    expect(await found('whisper')).toContain('/quiet')
    expect(await found('secretword')).not.toContain('/under-closed')
  })

  it('cannot take an address of the site, stand two levels deep or below themselves', async () => {
    const refused = (data: Record<string, unknown>) => expect(payload.create({ collection: 'pages', data: { ...LIVE, title: 'X', place: 'about', ...data } as never, ...quiet })).rejects.toThrow()
    await refused({ slug: 'projects' })
    await refused({ slug: 'now' })
    await refused({ slug: 'deep', parent: ids['last-year'] })
    await expect(payload.update({ collection: 'pages', id: ids.now, data: { parent: ids.hire } as never, ...quiet })).rejects.toThrow()
    await expect(payload.update({ collection: 'pages', id: ids.hire, data: { parent: ids.hire } as never, ...quiet })).rejects.toThrow()
  })
})
