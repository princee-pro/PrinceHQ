import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { GET as getMedia } from '@/app/(frontend)/media/[id]/[variant]/route'
import { AttachRefusedError, attachCertificates, formatAttachReport } from '@/import/attach-certificates'
import { getCredentialBySlug, getHome, getProfile, listHomeProjects } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// S2 parts C and D against a real Payload, in this file's throwaway test_
// schema:
//   - the media route serves a certificate only while its credential is
//     published and public (and the image itself is public);
//   - the public projections of the new fields: published values only, no
//     private relation, no file names;
//   - `pnpm attach:certificates`: two synthetic images, drafts only, skips,
//     and refusals that write nothing.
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

let payload: Payload
let folders: string
const media: Record<string, number> = {}
const credentials: Record<string, number> = {}

async function image(width = 800, height = 566): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: '#efe9dc' } }).png().toBuffer()
}

const webp = async () => sharp(await image(1200, 849)).webp().toBuffer()

async function upload(key: string, visibility: 'public' | 'private') {
  const data = await image()
  const doc = await payload.create({
    collection: 'media',
    data: { alt: `Synthetic certificate ${key}`, visibility },
    file: { data, mimetype: 'image/png', name: `s2-${key}.png`, size: data.length },
    ...quiet,
  })
  media[key] = doc.id
}

async function credential(
  key: string,
  options: { visibility: 'public' | 'private'; status: 'published' | 'draft'; certificate?: number },
) {
  const data = {
    title: `S2 Credential ${key}`,
    slug: `s2-${key}`,
    kind: 'single' as const,
    status: 'completed' as const,
    exhibit: true,
    visibility: options.visibility,
    certificateImage: options.certificate,
  }
  const doc =
    options.status === 'draft'
      ? await payload.create({ collection: 'credentials', data: { ...data, _status: 'draft' }, draft: true, ...quiet })
      : await payload.create({ collection: 'credentials', data: { ...data, ...PUBLISHED }, ...quiet })
  credentials[key] = doc.id
}

const fetchMedia = (id: number, variant = 'original') =>
  getMedia(new Request(`http://localhost/media/${id}/${variant}`), { params: Promise.resolve({ id: String(id), variant }) })

const status = async (id: number) => (await fetchMedia(id)).status

const mediaCount = async () => (await payload.count({ collection: 'media', overrideAccess: true })).totalDocs

const latestCertificate = async (key: string) =>
  (await payload.findByID({ collection: 'credentials', id: credentials[key], draft: true, depth: 0, overrideAccess: true }))
    .certificateImage

/** A folder with map.json and the files given, under this run's temporary root. */
async function certificateFolder(name: string, map: unknown, files: string[]): Promise<string> {
  const folder = join(folders, name)
  await mkdir(folder, { recursive: true })
  await writeFile(join(folder, 'map.json'), JSON.stringify(map))
  for (const file of files) {
    await mkdir(join(folder, file, '..'), { recursive: true })
    await writeFile(join(folder, file), await webp())
  }
  return folder
}

const refusalOf = async (folder: string): Promise<string[]> => {
  const error = await attachCertificates(payload, folder).catch((caught: unknown) => caught)
  expect(error).toBeInstanceOf(AttachRefusedError)
  return (error as AttachRefusedError).problems
}

beforeAll(async () => {
  payload = await startTestPayload()
  folders = await mkdtemp(join(tmpdir(), 'princehq-int-certificates-'))

  for (const key of ['public', 'private', 'draft', 'withdrawn', 'later']) await upload(key, 'public')
  await upload('private-image', 'private')
  await credential('public', { visibility: 'public', status: 'published', certificate: media.public })
  await credential('private', { visibility: 'private', status: 'published', certificate: media.private })
  await credential('draft', { visibility: 'public', status: 'draft', certificate: media.draft })
  await credential('withdrawn', { visibility: 'public', status: 'published', certificate: media.withdrawn })
  await credential('private-image', { visibility: 'public', status: 'published', certificate: media['private-image'] })
  await credential('later', { visibility: 'public', status: 'published' })
  // Targets for the attach command: one published and public, one a private draft.
  await credential('attach-one', { visibility: 'public', status: 'published' })
  await credential('attach-two', { visibility: 'private', status: 'draft' })

  const skill = await payload.create({
    collection: 'skills',
    data: { name: 'S2 Public Skill', slug: 's2-public-skill', discipline: 'research', visibility: 'public', ...PUBLISHED },
    ...quiet,
  })
  const hiddenSkill = await payload.create({
    collection: 'skills',
    data: { name: 'S2 Hidden Skill', slug: 's2-hidden-skill', discipline: 'research', visibility: 'private', ...PUBLISHED },
    ...quiet,
  })
  const organization = await payload.create({
    collection: 'organizations',
    data: { name: 'S2 Public Lab', visibility: 'public', ...PUBLISHED },
    ...quiet,
  })
  const hiddenOrganization = await payload.create({
    collection: 'organizations',
    data: { name: 'S2 Hidden Client', visibility: 'private', ...PUBLISHED },
    ...quiet,
  })
  const project = await payload.create({
    collection: 'projects',
    data: {
      title: 'S2 Bench Project',
      slug: 's2-bench',
      gallery: 'collection',
      tier: 'standard',
      status: 'concept',
      visibility: 'public',
      tagline: 'A published tagline',
      stateNote: 'Published state note',
      headline: 'A published headline.',
      stack: [skill.id, hiddenSkill.id],
      organizations: [organization.id, hiddenOrganization.id],
      ...PUBLISHED,
    },
    ...quiet,
  })
  await payload.update({
    collection: 'projects',
    id: project.id,
    data: { tagline: 'A draft tagline', stateNote: 'Draft state note' },
    draft: true,
    ...quiet,
  })
  await payload.create({
    collection: 'projects',
    data: {
      title: 'S2 Private Project',
      slug: 's2-private',
      gallery: 'collection',
      tier: 'standard',
      status: 'concept',
      visibility: 'private',
      tagline: 'Private tagline',
      ...PUBLISHED,
    },
    ...quiet,
  })
  await payload.updateGlobal({ slug: 'profile', data: { name: 'S2 Owner', title: 'Published title', _status: 'published' }, ...quiet })
  await payload.updateGlobal({ slug: 'profile', data: { title: 'Draft title' }, draft: true, ...quiet })
  await payload.updateGlobal({
    slug: 'home',
    data: {
      heroLede: 'Published hero lede',
      method: { heading: 'Published method', lede: 'Published method lede', steps: [{ title: 'One', detail: 'First' }] },
      recordNote: 'Published record note',
      contactHeading: 'Published contact heading',
      sections: [
        { section: 'hero', visible: true },
        { section: 'flagships', visible: true },
        { section: 'bench', visible: false },
      ],
      _status: 'published',
    },
    ...quiet,
  })
  await payload.updateGlobal({ slug: 'home', data: { heroLede: 'Draft hero lede' }, draft: true, ...quiet })
})

afterAll(async () => {
  await stopTestPayload(payload)
  await rm(uploads.root, { recursive: true, force: true })
  if (folders) await rm(folders, { recursive: true, force: true })
})

describe('the media route: certificate eligibility (S2 part C)', () => {
  it('serves the certificate of a published, public credential, in each variant', async () => {
    expect(await status(media.public)).toBe(200)
    expect((await fetchMedia(media.public, 'hero-390')).status).toBe(200)
  })

  it('refuses the certificate of a private credential and of a draft-only credential', async () => {
    expect(await status(media.private)).toBe(404)
    expect(await status(media.draft)).toBe(404)
  })

  it('refuses a private image even when a published, public credential uses it', async () => {
    expect(await status(media['private-image'])).toBe(404)
  })

  it('refuses a certificate set only in a newer draft, then serves it once published', async () => {
    await payload.update({
      collection: 'credentials',
      id: credentials.later,
      data: { certificateImage: media.later },
      draft: true,
      ...quiet,
    })
    expect(await status(media.later)).toBe(404)
    await payload.update({ collection: 'credentials', id: credentials.later, data: { _status: 'published' }, ...quiet })
    expect(await status(media.later)).toBe(200)
  })

  it('stops serving at once when the credential is made private', async () => {
    expect(await status(media.withdrawn)).toBe(200)
    await payload.update({ collection: 'credentials', id: credentials.withdrawn, data: { visibility: 'private' }, ...quiet })
    expect(await status(media.withdrawn)).toBe(404)
  })
})

describe('the public projections of the S2 fields (no private leaks)', () => {
  it('gives a credential page its certificate through the media route only', async () => {
    const page = await getCredentialBySlug('s2-public')
    expect(page?.certificate?.alt).toBe('Synthetic certificate public')
    expect(page?.certificate?.full.url).toBe(`/media/${media.public}/original`)
    for (const source of page?.certificate?.sources ?? []) expect(source.url.startsWith(`/media/${media.public}/`)).toBe(true)
    const serialized = JSON.stringify(page)
    expect(serialized).not.toContain('s2-public.png')
    expect(serialized).not.toContain('/api/')
  })

  it('leaves out a private certificate image, and refuses a private or draft credential', async () => {
    expect((await getCredentialBySlug('s2-private-image'))?.certificate).toBeNull()
    expect(await getCredentialBySlug('s2-private')).toBeNull()
    expect(await getCredentialBySlug('s2-draft')).toBeNull()
  })

  it('reads the published tagline, state note and headline, with public relations only', async () => {
    const projects = await listHomeProjects()
    const bench = projects.find((project) => project.slug === 's2-bench')
    expect(bench).toMatchObject({ tagline: 'A published tagline', stateNote: 'Published state note', headline: 'A published headline.' })
    expect(bench?.stack.map((skill) => skill.name)).toEqual(['S2 Public Skill'])
    expect(bench?.organizations.map((organization) => organization.name)).toEqual(['S2 Public Lab'])
    const serialized = JSON.stringify(projects)
    for (const hidden of ['Draft state note', 'A draft tagline', 'S2 Hidden Skill', 'S2 Hidden Client', 'S2 Private Project', 'Private tagline']) {
      expect(serialized).not.toContain(hidden)
    }
  })

  it('reads the published profile title and Home copy, never a newer draft', async () => {
    expect((await getProfile())?.title).toBe('Published title')
    const home = await getHome()
    expect(home.heroLede).toBe('Published hero lede')
    expect(home.method).toEqual({ heading: 'Published method', lede: 'Published method lede', steps: [{ title: 'One', detail: 'First' }] })
    expect(home.recordNote).toBe('Published record note')
    expect(home.contactHeading).toBe('Published contact heading')
    // A retired value reads as the sections that took its place; a hidden section stays out.
    expect(home.sections).toEqual(['hero', 'axiis', 'fxil'])
    expect(JSON.stringify(home)).not.toContain('Draft hero lede')
  })
})

describe('pnpm attach:certificates (S2 part C)', () => {
  it('attaches two synthetic certificates as drafts, and publishes nothing', async () => {
    const before = await mediaCount()
    const folder = await certificateFolder(
      'two',
      [
        { credential: 's2-attach-one', file: 'one.webp' },
        { credential: 's2-attach-two', file: 'nested/two.webp' },
      ],
      ['one.webp', 'nested/two.webp'],
    )

    expect(formatAttachReport(await attachCertificates(payload, folder))).toBe(
      [
        'Certificates: attached 2, skipped 0. Nothing was published: each certificate is a draft change to its credential.',
        '  attached s2-attach-one  one.webp',
        '  attached s2-attach-two  nested/two.webp',
      ].join('\n'),
    )
    expect(await mediaCount()).toBe(before + 2)

    const one = await latestCertificate('attach-one')
    const two = await latestCertificate('attach-two')
    expect(typeof one).toBe('number')
    expect(typeof two).toBe('number')
    const created = await payload.findByID({ collection: 'media', id: one as number, depth: 0, overrideAccess: true })
    expect(created).toMatchObject({ alt: 'The certificate for S2 Credential attach-one', visibility: 'public' })

    // Nothing is live: the published credential still has no certificate, and the image is not served.
    expect((await getCredentialBySlug('s2-attach-one'))?.certificate).toBeNull()
    expect(await status(one as number)).toBe(404)
    const draftOnly = await payload.findByID({
      collection: 'credentials',
      id: credentials['attach-two'],
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    expect(draftOnly).toMatchObject({ _status: 'draft', visibility: 'private' })

    // Once the owner publishes the credential, the certificate shows.
    await payload.update({ collection: 'credentials', id: credentials['attach-one'], data: { _status: 'published' }, ...quiet })
    expect(await status(one as number)).toBe(200)
  })

  it('skips entries already attached, and uploads nothing again', async () => {
    const before = await mediaCount()
    const folder = await certificateFolder('again', [{ credential: 's2-attach-one', file: 'one.webp' }], ['one.webp'])
    expect(formatAttachReport(await attachCertificates(payload, folder))).toBe(
      [
        'Certificates: attached 0, skipped 1. Nothing was published: each certificate is a draft change to its credential.',
        '  skipped  s2-attach-one  already attached',
      ].join('\n'),
    )
    expect(await mediaCount()).toBe(before)
  })

  it('refuses unknown slugs and paths outside the folder, and writes nothing', async () => {
    const before = await mediaCount()
    await writeFile(join(folders, 'outside.webp'), await webp())
    const folder = await certificateFolder(
      'refused',
      [
        { credential: 's2-later', file: 'fine.webp' },
        { credential: 's2-withdrawn', file: 'fine.webp', alt: 'an unknown key' },
        { credential: 's2-no-such-credential', file: 'fine.webp' },
        { credential: 's2-public', file: '../outside.webp' },
        { credential: 's2-private', file: join(folders, 'outside.webp') },
        { credential: 's2-draft', file: 'missing.webp' },
        { credential: 's2-withdrawn', file: 'map.json' },
      ],
      ['fine.webp'],
    )
    expect(await refusalOf(folder)).toEqual([
      'map.json[1]: ENTRY_INVALID',
      'map.json[2] (s2-no-such-credential): UNKNOWN_CREDENTIAL',
      'map.json[3] (s2-public): FILE_OUTSIDE_FOLDER_OR_MISSING',
      'map.json[4] (s2-private): FILE_OUTSIDE_FOLDER_OR_MISSING',
      'map.json[5] (s2-draft): FILE_OUTSIDE_FOLDER_OR_MISSING',
      'map.json[6] (s2-withdrawn): FILE_TYPE_INVALID',
    ])
    expect(await mediaCount()).toBe(before)
    expect(await latestCertificate('later')).toBe(media.later)
  })

  it('refuses a missing folder, a missing map and a map that is not a list', async () => {
    expect(await refusalOf(join(folders, 'no-such-folder'))).toEqual(['folder: FOLDER_MISSING'])
    await mkdir(join(folders, 'empty'))
    expect(await refusalOf(join(folders, 'empty'))).toEqual(['map.json: MAP_MISSING'])
    const notList = await certificateFolder('not-a-list', { credential: 's2-later', file: 'x.webp' }, [])
    expect(await refusalOf(notList)).toEqual(['map.json: MAP_NOT_A_LIST'])
  })
})
