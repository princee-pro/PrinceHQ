import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { ContentPackageError, formatReport, importContentPackage } from '@/import/content-package'
import { getContactPublic, getProjectBySlug } from '@/server/public-data'

import { anonymousRest, quiet, startTestPayload, stopTestPayload } from './helpers'

// P2-01 sections 5 and 8: the content import. A dry run writes nothing; an
// import creates private drafts only; a second import changes nothing; a
// metric without a source stops the import; a published record only gains a
// new draft version and keeps its visibility; media lose their metadata.
const EXAMPLE = resolve(import.meta.dirname, '../../content-examples/demo-package')
const EXIF_MARKER = 'IMPORT-EXIF-MARKER'

let payload: Payload
let root: string

beforeAll(async () => {
  payload = await startTestPayload()
  root = await mkdtemp(join(tmpdir(), 'import-int-'))
})

afterAll(async () => {
  // Deleting the media documents also deletes their files from apps/web/media/.
  if (payload) {
    const media = await payload.find({ collection: 'media', depth: 0, limit: 100, pagination: false, overrideAccess: true })
    for (const doc of media.docs) await payload.delete({ collection: 'media', id: doc.id, overrideAccess: true, ...quiet })
  }
  await stopTestPayload(payload)
  if (root) await rm(root, { recursive: true, force: true })
})

/** A copy of the example package in a temporary folder, with optional changes. */
async function examplePackage(name: string, change?: (folder: string) => Promise<void>): Promise<string> {
  const folder = join(root, name)
  await cp(EXAMPLE, folder, { recursive: true })
  if (change) await change(folder)
  return folder
}

async function editJson(folder: string, file: string, edit: (records: Array<Record<string, unknown>>) => void) {
  const path = join(folder, file)
  const records = JSON.parse(await readFile(path, 'utf8')) as Array<Record<string, unknown>>
  edit(records)
  await writeFile(path, JSON.stringify(records))
}

const latest = async (collection: 'projects' | 'credentials' | 'notes' | 'organizations' | 'skills', slug: string) =>
  (
    await payload.find({
      collection,
      where: { slug: { equals: slug } },
      draft: true,
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0] as unknown as Record<string, unknown> | undefined

const SLUGS = {
  organizations: ['example-press'],
  skills: ['example-skill-writing'],
  projects: ['example-imported-cabinet'],
  credentials: ['example-course', 'example-programme'],
  notes: ['example-imported-note'],
} as const

describe('the import command', () => {
  it('a dry run reports what it would do and writes nothing', async () => {
    const report = await importContentPackage(payload, EXAMPLE, { dryRun: true })
    expect(report.dryRun).toBe(true)
    expect(report.collections.credentials).toEqual({ created: 2, updated: 0, unchanged: 0 })
    expect(report.globals).toEqual({ created: 0, updated: 1, unchanged: 0 })
    for (const [collection, slugs] of Object.entries(SLUGS)) {
      for (const slug of slugs) expect(await latest(collection as keyof typeof SLUGS, slug), slug).toBeUndefined()
    }
    const contact = await payload.findGlobal({ slug: 'contact', draft: true, overrideAccess: true })
    expect(contact.bookingLabel ?? null).toBeNull()
  })

  it('creates every record as a private draft, never published', async () => {
    const report = await importContentPackage(payload, EXAMPLE, { dryRun: false })
    expect(report.collections.projects).toEqual({ created: 1, updated: 0, unchanged: 0 })
    for (const [collection, slugs] of Object.entries(SLUGS)) {
      for (const slug of slugs) {
        const doc = await latest(collection as keyof typeof SLUGS, slug)
        expect(doc, slug).toMatchObject({ _status: 'draft', visibility: 'private' })
      }
    }
    // Relationships resolved by slug.
    const programme = await latest('credentials', 'example-programme')
    const course = await latest('credentials', 'example-course')
    const organization = await latest('organizations', 'example-press')
    expect(course?.parent).toBe(programme?.id)
    expect(course?.issuer).toBe(organization?.id)
    // Nothing public.
    expect(await getProjectBySlug('example-imported-cabinet')).toBeNull()
    const { body } = await anonymousRest('/projects?depth=0&draft=true&limit=100')
    expect((body as { docs: unknown[] }).docs).toEqual([])
    // The Contact global gained a draft; the public side still has nothing.
    const draftContact = await payload.findGlobal({ slug: 'contact', draft: true, overrideAccess: true })
    expect(draftContact.bookingLabel).toBe('Book a 30-minute conversation')
    expect((await getContactPublic()).bookingLabel).toBeNull()
  })

  it('a second import of the same package changes nothing', async () => {
    const before = await latest('projects', 'example-imported-cabinet')
    const report = await importContentPackage(payload, EXAMPLE, { dryRun: false })
    for (const counts of [...Object.values(report.collections), report.globals]) {
      expect(counts.created + counts.updated).toBe(0)
    }
    const after = await latest('projects', 'example-imported-cabinet')
    expect(after?.updatedAt).toBe(before?.updatedAt)
  })

  it('prints counts, and with --verbose positions and the Contact field names', async () => {
    const report = await importContentPackage(payload, EXAMPLE, { dryRun: true })
    const quietText = formatReport(report, false)
    expect(quietText).not.toContain('example-imported-cabinet')
    const verbose = formatReport(report, true)
    expect(verbose).toContain('records[4][0]: unchanged')
    expect(verbose).toContain('records[1][0] (bookingLabel, timezoneLabel): unchanged')
    for (const value of ['example-imported-cabinet', 'projects.json', 'Book a 30-minute conversation', 'Example City']) {
      expect(quietText).not.toContain(value)
      expect(verbose).not.toContain(value)
    }
  })

  it('a metric without a source stops the import before anything is written', async () => {
    const folder = await examplePackage('unsourced-metric', (target) =>
      editJson(target, 'projects.json', (records) => {
        const project = records[0] as { slug: string; blocks: Array<{ blockType: string; items?: unknown[] }> }
        project.slug = 'example-unsourced-metric'
        const metrics = project.blocks.find((block) => block.blockType === 'metrics')
        metrics?.items?.push({ value: 99, label: 'No source (synthetic)' })
      }),
    )
    await expect(importContentPackage(payload, folder, { dryRun: false })).rejects.toThrow(ContentPackageError)
    expect(await latest('projects', 'example-unsourced-metric')).toBeUndefined()
  })

  it('a published record only gains a new draft version, which keeps its visibility', async () => {
    const current = await latest('projects', 'example-imported-cabinet')
    await payload.update({
      collection: 'projects',
      id: Number(current?.id),
      data: { visibility: 'public', _status: 'published', verification: 'unverified' },
      overrideAccess: true,
      ...quiet,
    })
    expect((await getProjectBySlug('example-imported-cabinet'))?.summary).toBe(
      'A synthetic project imported from the example package.',
    )

    const folder = await examplePackage('changed-summary', (target) =>
      editJson(target, 'projects.json', (records) => {
        records[0]!.summary = 'A changed synthetic summary.'
      }),
    )
    const report = await importContentPackage(payload, folder, { dryRun: false })
    expect(report.collections.projects).toEqual({ created: 0, updated: 1, unchanged: 0 })

    // The published version is untouched and still public.
    const live = await getProjectBySlug('example-imported-cabinet')
    expect(live?.summary).toBe('A synthetic project imported from the example package.')
    // The latest version is a draft with the change. The import did not write
    // visibility on this update, so the owner's "public" is kept.
    expect(await latest('projects', 'example-imported-cabinet')).toMatchObject({
      _status: 'draft',
      visibility: 'public',
      summary: 'A changed synthetic summary.',
    })
  })

  it('uploads media as private, with the metadata stripped', async () => {
    const folder = await examplePackage('with-media', async (target) => {
      await mkdir(join(target, 'media'))
      const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#7b93ff' } })
        .jpeg()
        .withExif({ IFD0: { Copyright: EXIF_MARKER } })
        .toBuffer()
      expect((await sharp(image).metadata()).exif).toBeDefined()
      await writeFile(join(target, 'media', 'example-cover.jpg'), image)
      await editJson(target, 'projects.json', (records) => {
        records[0]!.cover = { file: 'example-cover.jpg', alt: 'A synthetic cover' }
      })
    })
    const report = await importContentPackage(payload, folder, { dryRun: false })
    expect(report.media).toEqual({ created: 1, updated: 0, unchanged: 0 })
    const verbose = formatReport(report, true)
    expect(verbose).toContain('records[4][0].cover.file: created')
    expect(verbose).not.toContain('example-cover.jpg')

    const media = await payload.find({
      collection: 'media',
      where: { filename: { equals: 'example-cover.jpg' } },
      depth: 0,
      overrideAccess: true,
    })
    const doc = media.docs[0]
    expect(doc?.visibility).toBe('private')
    expect((await latest('projects', 'example-imported-cabinet'))?.cover).toBe(doc?.id)
    const stored = await readFile(resolve(process.cwd(), 'media', String(doc?.filename)))
    expect((await sharp(stored).metadata()).exif).toBeUndefined()
    expect(stored.includes(Buffer.from(EXIF_MARKER))).toBe(false)
  })
})
