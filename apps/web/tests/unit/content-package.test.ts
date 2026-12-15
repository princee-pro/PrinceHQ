import { lstat, mkdtemp, mkdir, realpath, rename, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import type { Payload, SanitizedConfig } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { checkContentPackage, ContentPackageError, formatReport, importContentPackage } from '@/import/content-package'

vi.mock('node:fs/promises', { spy: true })

// P2-01 section 5: the content package check, against the real Payload
// config and without a database. The writes (upsert, drafts, idempotence)
// are covered by tests/integration/import.int.test.ts.

const EXAMPLE = resolve(import.meta.dirname, '../../content-examples/demo-package')
const MANIFEST = { name: 'unit-test-package', contentFormat: 1 }

let config: SanitizedConfig
let root: string
let counter = 0

// Loading the real Payload config imports Payload, Lexical and the Postgres
// adapter. On this laptop that can take longer than Vitest's 10-second
// default hook timeout when the machine is busy, which skipped every test here once.
beforeAll(async () => {
  config = await (await import('@payload-config')).default
  root = await mkdtemp(join(tmpdir(), 'content-package-'))
}, 60_000)

afterAll(async () => {
  // Only the temporary folder this file created.
  if (root) await rm(root, { recursive: true, force: true })
})

/** Writes a package into a fresh temporary folder and returns its path. */
async function writePackage(records: unknown, options: { manifest?: unknown; media?: string[] } = {}): Promise<string> {
  counter += 1
  const folder = join(root, `package-${counter}`)
  await mkdir(folder)
  if (options.manifest !== null) {
    await writeFile(join(folder, 'package.json'), JSON.stringify(options.manifest ?? MANIFEST))
  }
  await writeFile(join(folder, 'records.json'), JSON.stringify(records))
  if (options.media) {
    await mkdir(join(folder, 'media'))
    for (const file of options.media) await writeFile(join(folder, 'media', file), 'not really an image')
  }
  return folder
}

async function problemsOf(folder: string): Promise<string[]> {
  try {
    await checkContentPackage(config, folder)
  } catch (error) {
    if (error instanceof ContentPackageError) return error.problems
    throw error
  }
  return []
}

const skill = { collection: 'skills', slug: 'unit-skill', name: 'Unit Skill (synthetic)', discipline: 'research' }
const metricsProject = (items: unknown[]) => ({
  collection: 'projects',
  slug: 'unit-project',
  title: 'Unit Project (synthetic)',
  blocks: [{ blockType: 'metrics', items }],
})

describe('the synthetic example package', () => {
  it('passes the check, with every record and the Contact global', async () => {
    const { prepared } = await checkContentPackage(config, EXAMPLE)
    const keys = prepared.map((item) => (item.kind === 'global' ? `global:${item.global}` : `${item.collection}/${item.slug}`))
    expect(keys.sort()).toEqual([
      'credentials/example-course',
      'credentials/example-programme',
      'global:contact',
      'notes/example-imported-note',
      'organizations/example-press',
      'projects/example-imported-cabinet',
      'skills/example-skill-writing',
    ])
  })
})

describe('the check refuses a package and names the problem', () => {
  it('a metric without a source', async () => {
    const problems = await problemsOf(await writePackage([metricsProject([{ value: 3, label: 'Unsourced' }])]))
    expect(problems).toContain('records[0][0].blocks[0].items[0].source: METRIC_SOURCE_REQUIRED')
  })

  it('a metric with a blank source', async () => {
    const problems = await problemsOf(await writePackage([metricsProject([{ value: 3, label: 'Blank', source: '  ' }])]))
    expect(problems).toContain('records[0][0].blocks[0].items[0].source: METRIC_SOURCE_REQUIRED')
  })

  it('accepts a metric with a source', async () => {
    const folder = await writePackage([metricsProject([{ value: 3, label: 'Sourced', source: 'Unit test fixture' }])])
    expect(await problemsOf(folder)).toEqual([])
  })

  it('an unknown field, at the top level and inside a block', async () => {
    const problems = await problemsOf(
      await writePackage([
        { ...skill, colour: 'blue' },
        { ...metricsProject([{ value: 1, label: 'x', source: 's', confidence: 'high' }]) },
      ]),
    )
    expect(problems).toContain('records[0][0]: FIELD_UNKNOWN')
    expect(problems).toContain('records[0][1].blocks[0].items[0]: FIELD_UNKNOWN')
  })

  it('a missing required field', async () => {
    const problems = await problemsOf(await writePackage([{ collection: 'skills', slug: 'no-name', discipline: 'research' }]))
    expect(problems).toContain('records[0][0].name: FIELD_REQUIRED')
  })

  it('visibility, _status, id and verification, which the import sets or the owner sets', async () => {
    const problems = await problemsOf(
      await writePackage([{ ...skill, visibility: 'public', _status: 'published', id: 7, verification: 'verified' }]),
    )
    for (const key of ['visibility', '_status', 'id', 'verification']) {
      expect(problems).toContain(`records[0][0].${key}: FIELD_FORBIDDEN`)
    }
  })

  it('an unknown collection, a bad slug, a duplicate and an option that does not exist', async () => {
    const problems = await problemsOf(
      await writePackage([
        { collection: 'users', slug: 'someone' },
        { ...skill, slug: 'Not A Slug' },
        skill,
        skill,
        { ...skill, slug: 'unit-skill-two', discipline: 'astrology' },
      ]),
    )
    expect(problems).toContain('records[0][0].collection: COLLECTION_UNKNOWN')
    expect(problems).toContain('records[0][1].slug: SLUG_INVALID')
    expect(problems).toContain('records[0][3].slug: RECORD_DUPLICATE')
    expect(problems).toContain('records[0][4].discipline: OPTION_INVALID')
  })

  it('an unknown block type and an invalid diagram', async () => {
    const problems = await problemsOf(
      await writePackage([
        {
          collection: 'projects',
          slug: 'unit-blocks',
          title: 'Unit Blocks',
          blocks: [{ blockType: 'carousel' }, { blockType: 'diagram', title: 'Broken', graph: { nodes: [], edges: [] } }],
        },
      ]),
    )
    expect(problems).toContain('records[0][0].blocks[0].blockType: BLOCK_TYPE_UNKNOWN')
    expect(problems).toContain('records[0][0].blocks[1].graph: DIAGRAM_INVALID')
  })

  it('a missing manifest, or one without a name or the content format', async () => {
    expect(await problemsOf(await writePackage([skill], { manifest: null }))).toContain(
      'manifest: MANIFEST_REQUIRED',
    )
    const problems = await problemsOf(await writePackage([skill], { manifest: { contentFormat: 2 } }))
    expect(problems).toContain('manifest.name: MANIFEST_NAME_REQUIRED')
    expect(problems).toContain('manifest.contentFormat: MANIFEST_FORMAT_UNSUPPORTED')
  })

  it('a media file that is not in media/, or a name that leaves the folder', async () => {
    const project = (file: string, index: number) => ({
      collection: 'projects',
      slug: `unit-media-${index}`,
      title: 'Unit Media',
      cover: { file, alt: 'A synthetic cover' },
    })
    const problems = await problemsOf(
      await writePackage([project('missing.png', 0), project('../escape.png', 1), project('present.png', 2)], {
        media: ['present.png'],
      }),
    )
    expect(problems).toEqual(['records[0][0].cover.file: MEDIA_FILE_MISSING', 'records[0][1].cover.file: MEDIA_NAME_INVALID'])
  })

  it('a global: unknown, with a slug, or with a field it does not have', async () => {
    const problems = await problemsOf(
      await writePackage([
        { global: 'secrets' },
        { global: 'contact', slug: 'contact' },
        { global: 'profiles', colour: 'blue' },
      ]),
    )
    expect(problems).toContain('records[0][0].global: GLOBAL_UNKNOWN')
    expect(problems).toContain('records[0][1].slug: GLOBAL_SLUG_FORBIDDEN')
    expect(problems).toContain('records[0][2]: FIELD_UNKNOWN')
  })

  it('never puts a field value into a problem (Contact holds private values)', async () => {
    const marker = 'value-marker-curator@example.invalid'
    const folder = await writePackage([
      { global: 'contact', publicEmail: 42, whatsappNumber: ['250700000000'], [marker]: marker },
      { ...skill, name: 7, colour: marker },
      {
        ...metricsProject([]),
        cover: { file: 'media-value-marker.png', alt: marker },
        blocks: [{
          blockType: 'diagram',
          title: 'Synthetic diagram',
          graph: {
            nodes: [{ id: marker, label: 'One' }, { id: marker, label: 'Two' }],
            edges: [{ from: marker, to: 'edge-value-marker' }],
          },
        }],
      },
    ])
    await rename(join(folder, 'records.json'), join(folder, 'record-value-marker.json'))
    const problems = await problemsOf(folder)
    expect(problems).toContain('records[0][2].blocks[0].graph: DIAGRAM_INVALID')
    expect(problems).toContain('records[0][2].cover.file: MEDIA_FILE_MISSING')
    const text = problems.join('\n')
    expect(text).not.toContain(marker)
    expect(text).not.toContain('value-marker')
    expect(text).not.toContain('250700000000')
  })
})

describe('the import boundaries', () => {
  it('stores reference-shaped rich text and JSON as data without their own lookup or upload', async () => {
    const referenceLike = {
      $ref: { collection: 'organizations', slug: 'synthetic-reference' },
      $media: { file: 'synthetic-image.png', alt: 'Synthetic image' },
    }
    const body = { root: { children: [{ ...referenceLike }] } }
    const graph = { nodes: [{ id: 'node', label: 'Node' }], edges: [], ...referenceLike }
    const folder = await writePackage({
      ...metricsProject([]),
      body,
      blocks: [{ blockType: 'diagram', title: 'Synthetic diagram', graph }],
    })
    const find = vi.fn().mockResolvedValue({ docs: [] })
    const create = vi.fn().mockResolvedValue({ id: 1 })
    const payload = { config, find, create } as unknown as Payload

    await importContentPackage(payload, folder, { dryRun: false })

    expect(find).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ collection: 'projects' }))
    expect(create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      collection: 'projects',
      data: expect.objectContaining({
        body,
        blocks: [{ blockType: 'diagram', title: 'Synthetic diagram', graph }],
      }),
    }))
  })

  it('refuses a linked media directory before reaching Payload', async () => {
    const folder = await writePackage(skill)
    const target = join(root, 'shared-media')
    await mkdir(target)
    await symlink(target, join(folder, 'media'), process.platform === 'win32' ? 'junction' : 'dir')
    expect(await problemsOf(folder)).toEqual(['media: MEDIA_DIRECTORY_UNSAFE'])
  })

  it('refuses a linked media file', async ({ skip }) => {
    const folder = await writePackage(skill, { media: ['regular.png'] })
    const target = join(folder, 'media', 'regular.png')
    try {
      await symlink(target, join(folder, 'media', 'linked.png'), 'file')
    } catch (error) {
      if (process.platform === 'win32' && (error as NodeJS.ErrnoException).code === 'EPERM') {
        skip('Windows did not grant file-symlink creation.')
        return
      }
      throw error
    }
    expect(await problemsOf(folder)).toEqual(['media[0]: MEDIA_FILE_UNSAFE'])
  })

  it('refuses a file whose filesystem metadata identifies it as a link', async () => {
    // Exercise the link rejection even on Windows accounts that cannot create a file symlink.
    const folder = await writePackage(skill, { media: ['image.png'] })
    const file = join(await realpath(folder), 'media', 'image.png')
    const fs = await vi.importActual<typeof import('node:fs/promises')>('node:fs/promises')
    vi.mocked(lstat).mockImplementation(async (path, options) => {
      const stat = await fs.lstat(path, options)
      if (path === file) {
        stat.isSymbolicLink = () => true
        stat.isFile = () => false
      }
      return stat
    })
    try {
      expect(await problemsOf(folder)).toEqual(['media[0]: MEDIA_FILE_UNSAFE'])
    } finally {
      vi.mocked(lstat).mockRestore()
    }
  })
})

describe('the printed summary', () => {
  const report = {
    dryRun: true,
    collections: { skills: { created: 1, updated: 0, unchanged: 2 } },
    globals: { created: 0, updated: 1, unchanged: 0 },
    media: { created: 0, updated: 0, unchanged: 0 },
    details: ['records[0][0]: would be created', 'records[0][1] (bookingLabel): would be updated'],
  }

  it('prints counts only by default', () => {
    const text = formatReport(report, false)
    expect(text).toContain('Dry run: nothing was written.')
    expect(text).toMatch(/skills\s+created 1, updated 0, unchanged 2/)
    expect(text).not.toContain('records[0][0]')
  })

  it('adds one line per record with --verbose', () => {
    expect(formatReport(report, true)).toContain('records[0][0]: would be created')
  })
})
