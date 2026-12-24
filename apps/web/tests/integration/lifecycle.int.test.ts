import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { revalidatePath } from 'next/cache'
import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Project } from '@/payload-types'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// P1-01 task L, integration cases 4 (versions), 5 (media metadata) and
// 6 (revalidation hooks, ADR-0008 R3). next/cache is mocked in setup.ts.

let payload: Payload
const mediaIds: number[] = []

beforeAll(async () => {
  payload = await startTestPayload()
})

afterAll(async () => {
  for (const id of mediaIds) await payload?.delete({ collection: 'media', id, ...quiet })
  await stopTestPayload(payload)
})

const project = (slug: string, extra: Pick<Project, 'visibility'> & Partial<Project>) => ({
  title: `Test ${slug}`,
  slug,
  tier: 'standard' as const,
  gallery: 'collection' as const,
  status: 'concept' as const,
  verification: 'unverified' as const,
  ...extra,
})

describe('case 4: versions', () => {
  it('an update creates a version, and restoring the previous version works', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: project('versioned', { title: 'Version One', visibility: 'private', _status: 'published' }),
      ...quiet,
    })
    const versionsOf = () =>
      payload.findVersions({ collection: 'projects', where: { parent: { equals: doc.id } }, limit: 50 })

    const before = await versionsOf()
    await payload.update({ collection: 'projects', id: doc.id, data: { title: 'Version Two' }, ...quiet })
    const after = await versionsOf()
    expect(after.totalDocs).toBe(before.totalDocs + 1)
    expect((await payload.findByID({ collection: 'projects', id: doc.id })).title).toBe('Version Two')

    const first = after.docs.find((version) => version.version.title === 'Version One')
    expect(first).toBeDefined()
    await payload.restoreVersion({ collection: 'projects', id: String(first?.id) })
    expect((await payload.findByID({ collection: 'projects', id: doc.id })).title).toBe('Version One')
  })
})

describe('case 5: media', () => {
  it('stores an uploaded image without its EXIF metadata', async () => {
    const marker = 'EXIF-MARKER-SYNTHETIC'
    const input = await sharp({ create: { width: 16, height: 16, channels: 3, background: '#0e0f0f' } })
      .jpeg()
      .withExif({ IFD0: { Copyright: marker, ImageDescription: marker } })
      .toBuffer()
    // Precondition: the generated test image really carries EXIF.
    expect((await sharp(input).metadata()).exif).toBeDefined()
    expect(input.includes(Buffer.from(marker))).toBe(true)

    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Test EXIF image', visibility: 'private' },
      file: { data: input, mimetype: 'image/jpeg', name: 'test-exif.jpg', size: input.length },
      ...quiet,
    })
    mediaIds.push(media.id)

    // staticDir is "media", relative to apps/web (the working directory of every script).
    const stored = await readFile(resolve(process.cwd(), 'media', String(media.filename)))
    expect((await sharp(stored).metadata()).exif).toBeUndefined()
    expect(stored.includes(Buffer.from(marker))).toBe(false)
  })
})

describe('case 6: revalidation hooks', () => {
  const revalidated = () => vi.mocked(revalidatePath).mock.calls.map(([path]) => path)

  beforeEach(() => {
    vi.mocked(revalidatePath).mockReset()
  })

  it('publishing a public record revalidates its routes', async () => {
    await payload.create({ collection: 'projects', data: project('hook-publish', { visibility: 'public', _status: 'published' }) })
    expect(revalidated()).toEqual(expect.arrayContaining(['/', '/projects/hook-publish']))
  })

  it('unpublishing revalidates', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: project('hook-unpublish', { visibility: 'public', _status: 'published' }),
      ...quiet,
    })
    await payload.update({ collection: 'projects', id: doc.id, data: { _status: 'draft' } })
    expect(revalidated()).toEqual(expect.arrayContaining(['/', '/projects/hook-unpublish']))
  })

  it('public to private revalidates', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: project('hook-private', { visibility: 'public', _status: 'published' }),
      ...quiet,
    })
    await payload.update({ collection: 'projects', id: doc.id, data: { visibility: 'private' } })
    expect(revalidated()).toEqual(expect.arrayContaining(['/', '/projects/hook-private']))
  })

  it('a draft edit of a private record does not revalidate', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: project('hook-quiet', { visibility: 'private', _status: 'published' }),
      ...quiet,
    })
    await payload.update({ collection: 'projects', id: doc.id, data: { title: 'Edited draft' }, draft: true })
    expect(revalidated()).toEqual([])
  })

  it('deleting a public record revalidates', async () => {
    const doc = await payload.create({
      collection: 'credentials',
      data: {
        title: 'Test hook credential',
        kind: 'single',
        status: 'completed',
        verification: 'unverified',
        visibility: 'public',
        _status: 'published',
      },
      ...quiet,
    })
    await payload.delete({ collection: 'credentials', id: doc.id })
    expect(revalidated()).toEqual(expect.arrayContaining(['/', '/experience']))
  })

  it('a failing revalidation never blocks a withdrawal', async () => {
    const doc = await payload.create({
      collection: 'projects',
      data: project('hook-failure', { visibility: 'public', _status: 'published' }),
      ...quiet,
    })
    vi.mocked(revalidatePath).mockImplementation(() => {
      throw new Error('simulated revalidation failure')
    })
    const updated = await payload.update({ collection: 'projects', id: doc.id, data: { visibility: 'private' } })
    expect(updated.visibility).toBe('private')
    expect((await payload.findByID({ collection: 'projects', id: doc.id })).visibility).toBe('private')
    expect(revalidated().length).toBeGreaterThan(0)
  })
})
