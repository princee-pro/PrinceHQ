import { rmSync } from 'node:fs'

import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { GET as getMedia } from '@/app/(frontend)/media/[id]/[variant]/route'
import { GET as getSearchIndex } from '@/app/(frontend)/search-index.json/route'
import { getHome } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// S1 section 8 and S1-V finding 3: the Studio's public reads against a real
// Payload, in this file's throwaway test_ schema. The model is S1-V's
// isolated privacy check:
//   - the media route's eligibility matrix, through the route handler;
//   - the getHome() projection;
//   - search eligibility, and the withdrawal regression (finding 1).
// Uploads go to a temporary folder, never apps/web/media. Synthetic values only.

const uploads = await vi.hoisted(async () => {
  const { mkdtempSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  return { root: mkdtempSync(join(tmpdir(), 'princehq-int-media-')) }
})

vi.mock('@/content/media', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/content/media')>()),
  MEDIA_STATIC_DIR: uploads.root,
}))

const PUBLISHED = { _status: 'published', verification: 'unverified' } as const
const PROJECT = { gallery: 'collection', tier: 'standard', status: 'concept' } as const

let payload: Payload
const media: Record<string, number> = {}
const projects: Record<string, number> = {}

async function upload(key: string, visibility: 'public' | 'private') {
  const data = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#4a4f57' } }).png().toBuffer()
  const doc = await payload.create({
    collection: 'media',
    data: { alt: `Synthetic texture ${key}`, visibility },
    file: { data, mimetype: 'image/png', name: `studio-${key}.png`, size: data.length },
    ...quiet,
  })
  media[key] = doc.id
}

async function project(key: string, title: string, visibility: 'public' | 'private', status: 'published' | 'draft', cover?: number) {
  const data = { title, slug: `studio-${key}`, ...PROJECT, visibility, cover }
  const doc =
    status === 'draft'
      ? await payload.create({ collection: 'projects', data: { ...data, _status: 'draft' }, draft: true, ...quiet })
      : await payload.create({ collection: 'projects', data: { ...data, ...PUBLISHED }, ...quiet })
  projects[key] = doc.id
}

const homeData = (data: Record<string, unknown>) => ({ slug: 'home' as const, data, ...quiet })

const fetchMedia = (id: number | string, variant = 'original') =>
  getMedia(new Request(`http://localhost/media/${id}/${variant}`), { params: Promise.resolve({ id: String(id), variant }) })

async function expectNotFound(id: number | string, variant = 'original') {
  const response = await fetchMedia(id, variant)
  expect(response.status).toBe(404)
  expect(await response.text()).toBe('Not found')
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('x-content-type-options')).toBe('nosniff')
}

async function expectServed(id: number, variant = 'original', type = 'image/png') {
  const response = await fetchMedia(id, variant)
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toBe(type)
  expect(response.headers.get('x-content-type-options')).toBe('nosniff')
  expect(response.headers.get('cache-control')).toBe('public, max-age=60, s-maxage=60, stale-while-revalidate=240')
  const body = Buffer.from(await response.arrayBuffer())
  expect(response.headers.get('content-length')).toBe(String(body.byteLength))
}

async function searchTitles(): Promise<{ titles: string[]; response: Response; entries: Record<string, unknown>[] }> {
  const response = await getSearchIndex(new Request('http://localhost:3000/search-index.json'))
  const { entries } = (await response.clone().json()) as { entries: Record<string, unknown>[] }
  return { titles: entries.map((entry) => String(entry.title)), response, entries }
}

beforeAll(async () => {
  payload = await startTestPayload()
  await upload('home', 'public')
  await upload('home-private', 'private')
  await upload('unreferenced', 'public')
  await upload('cover', 'public')
  await upload('draft-cover', 'public')
  await upload('private-cover', 'public')
  await upload('about', 'public')
  await project('public', 'Studio Public Project', 'public', 'published', media.cover)
  await project('draft', 'Studio Draft Project', 'public', 'draft', media['draft-cover'])
  await project('private', 'Studio Private Project', 'private', 'published', media['private-cover'])
  await project('withdrawn', 'Studio Withdrawal Project', 'public', 'published')
  await project('unpublished', 'Studio Unpublish Project', 'public', 'published')
  await payload.updateGlobal({ slug: 'about', data: { portrait: media.about, _status: 'published' }, ...quiet })
  await payload.updateGlobal(
    homeData({
      positioning: 'Studio published positioning',
      portrait: media.home,
      showPortrait: false,
      featuredProjects: [projects.public, projects.draft, projects.private],
      _status: 'published',
    }),
  )
})

afterAll(async () => {
  await stopTestPayload(payload)
  rmSync(uploads.root, { recursive: true, force: true })
})

describe('the media route: eligibility matrix (ADR-0010 D9)', () => {
  it('answers the same 404 for unknown, malformed and disallowed requests', async () => {
    await expectNotFound(999_999)
    await expectNotFound('abc')
    await expectNotFound('0')
    await expectNotFound(media.cover, '..')
    await expectNotFound(media.cover, 'hero-999')
  })

  it('refuses an unreferenced upload, a draft project’s cover and a private project’s cover', async () => {
    await expectNotFound(media.unreferenced)
    await expectNotFound(media['draft-cover'])
    await expectNotFound(media['private-cover'])
  })

  it('serves the cover of a published, public project and the published About portrait', async () => {
    await expectServed(media.cover)
    await expectServed(media.about)
  })

  it('refuses the Home portrait while the published Home hides it, even when a draft shows it', async () => {
    await expectNotFound(media.home)
    await payload.updateGlobal({ ...homeData({ portrait: media.home, showPortrait: true }), draft: true })
    await expectNotFound(media.home)
  })

  it('refuses a private upload that the published Home shows', async () => {
    await payload.updateGlobal(homeData({ portrait: media['home-private'], showPortrait: true, _status: 'published' }))
    await expectNotFound(media['home-private'])
  })

  it('serves the Home portrait once the published Home shows a public image, in each variant', async () => {
    await payload.updateGlobal(homeData({ portrait: media.home, showPortrait: true, _status: 'published' }))
    await expectServed(media.home)
    await expectServed(media.home, 'hero-390', 'image/webp')
  })
})

describe('getHome(): the published projection', () => {
  it('reads the published version, never a newer draft', async () => {
    await payload.updateGlobal({ ...homeData({ positioning: 'Studio draft positioning' }), draft: true })
    expect((await getHome()).positioning).toBe('Studio published positioning')
  })

  it('returns the shown public portrait through the media route only, without file names', async () => {
    const home = await getHome()
    expect(home.portrait?.sources.map((source) => source.url)).toContain(`/media/${media.home}/hero-390`)
    const serialized = JSON.stringify(home)
    expect(serialized).not.toContain('studio-home')
    expect(serialized).not.toContain('/api/')
  })

  it('keeps only the published, public featured projects', async () => {
    expect((await getHome()).featuredProjects).toEqual([{ slug: 'studio-public', title: 'Studio Public Project' }])
  })

  it('leaves out a hidden or private portrait', async () => {
    await payload.updateGlobal(homeData({ portrait: media['home-private'], showPortrait: true, _status: 'published' }))
    expect((await getHome()).portrait).toBeNull()
    await payload.updateGlobal(homeData({ portrait: media.home, showPortrait: false, _status: 'published' }))
    expect((await getHome()).portrait).toBeNull()
  })
})

describe('/search-index.json: eligibility and freshness (ADR-0008 R3)', () => {
  it('lists published, public records only, as public fields only, and has to be asked before every use', async () => {
    const { titles, response, entries } = await searchTitles()
    expect(response.headers.get('cache-control')).toBe('private, no-cache')
    expect(titles).toContain('Studio Public Project')
    expect(titles).not.toContain('Studio Draft Project')
    expect(titles).not.toContain('Studio Private Project')
    for (const entry of entries) expect(Object.keys(entry).sort()).toEqual(['check', 'facts', 'figure', 'group', 'links', 'note', 'summary', 'terms', 'title', 'url'])
  })

  it('answers “unchanged” without a body, until something changes', async () => {
    const ask = (tag: string) => getSearchIndex(new Request('http://localhost:3000/search-index.json', { headers: { 'if-none-match': tag } }))
    const { response } = await searchTitles()
    const tag = response.headers.get('etag') ?? ''
    expect(tag).toMatch(/^"[\w-]{27}"$/)
    const same = await ask(`W/${tag}`)
    expect([same.status, await same.text()]).toEqual([304, ''])
    await payload.update({ collection: 'projects', id: projects.withdrawn, data: { summary: 'Another sentence.' }, ...quiet })
    expect((await ask(tag)).status).toBe(200)
  })

  it('drops a record from the very next response once it is made private', async () => {
    expect((await searchTitles()).titles).toContain('Studio Withdrawal Project')
    await payload.update({ collection: 'projects', id: projects.withdrawn, data: { visibility: 'private' }, ...quiet })
    expect((await searchTitles()).titles).not.toContain('Studio Withdrawal Project')
  })

  it('drops a record from the very next response once it is unpublished', async () => {
    expect((await searchTitles()).titles).toContain('Studio Unpublish Project')
    await payload.update({ collection: 'projects', id: projects.unpublished, data: { _status: 'draft' }, ...quiet })
    expect((await searchTitles()).titles).not.toContain('Studio Unpublish Project')
  })
})
