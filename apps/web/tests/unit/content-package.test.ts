import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import type { SanitizedConfig } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { checkContentPackage, ContentPackageError, formatReport } from '@/import/content-package'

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
    expect(problems).toContain('records.json[0].blocks[0].items[0]: a metric needs a source')
  })

  it('a metric with a blank source', async () => {
    const problems = await problemsOf(await writePackage([metricsProject([{ value: 3, label: 'Blank', source: '  ' }])]))
    expect(problems).toContain('records.json[0].blocks[0].items[0]: a metric needs a source')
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
    expect(problems).toContain('records.json[0].colour: unknown field')
    expect(problems).toContain('records.json[1].blocks[0].items[0].confidence: unknown field')
  })

  it('a missing required field', async () => {
    const problems = await problemsOf(await writePackage([{ collection: 'skills', slug: 'no-name', discipline: 'research' }]))
    expect(problems).toContain('records.json[0].name: required field is missing')
  })

  it('visibility, _status, id and verification, which the import sets or the owner sets', async () => {
    const problems = await problemsOf(
      await writePackage([{ ...skill, visibility: 'public', _status: 'published', id: 7, verification: 'verified' }]),
    )
    for (const key of ['visibility', '_status', 'id', 'verification']) {
      expect(problems.some((problem) => problem.startsWith(`records.json[0].${key}: not allowed`))).toBe(true)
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
    expect(problems.some((problem) => problem.startsWith('records.json[0]: "collection" must be one of'))).toBe(true)
    expect(problems.some((problem) => problem.startsWith('records.json[1]: needs a "slug"'))).toBe(true)
    expect(problems).toContain('records.json[3]: skills/unit-skill appears twice in the package')
    expect(problems.some((problem) => problem.startsWith('records.json[4].discipline: not one of the allowed options'))).toBe(true)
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
    expect(problems.some((problem) => problem.startsWith('records.json[0].blocks[0]: unknown blockType'))).toBe(true)
    expect(problems.some((problem) => problem.startsWith('records.json[0].blocks[1].graph:'))).toBe(true)
  })

  it('a missing manifest, or one without a name or the content format', async () => {
    expect(await problemsOf(await writePackage([skill], { manifest: null }))).toContain(
      'package.json: missing (every content package needs a manifest)',
    )
    const problems = await problemsOf(await writePackage([skill], { manifest: { contentFormat: 2 } }))
    expect(problems).toContain('package.json: needs a "name"')
    expect(problems).toContain('package.json: "contentFormat" must be 1')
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
    expect(problems).toContain('records.json[0].cover: media/missing.png is not in the package')
    expect(problems.some((problem) => problem.startsWith('records.json[1].cover: the file must be a plain'))).toBe(true)
    expect(problems.some((problem) => problem.startsWith('records.json[2]'))).toBe(false)
  })

  it('a global: unknown, with a slug, or with a field it does not have', async () => {
    const problems = await problemsOf(
      await writePackage([
        { global: 'secrets' },
        { global: 'contact', slug: 'contact' },
        { global: 'profiles', colour: 'blue' },
      ]),
    )
    expect(problems.some((problem) => problem.startsWith('records.json[0]: "global" must be one of'))).toBe(true)
    expect(problems).toContain('records.json[1]: a global has no slug')
    expect(problems).toContain('records.json[2].colour: unknown field')
  })

  it('never puts a field value into a problem (Contact holds private values)', async () => {
    const marker = 'value-marker-curator@example.invalid'
    const problems = await problemsOf(
      await writePackage([
        { global: 'contact', publicEmail: 42, whatsappNumber: ['250700000000'], mystery: marker },
        { ...skill, name: 7, colour: marker },
      ]),
    )
    expect(problems.length).toBeGreaterThan(0)
    const text = problems.join('\n')
    expect(text).not.toContain(marker)
    expect(text).not.toContain('250700000000')
  })
})

describe('the printed summary', () => {
  const report = {
    dryRun: true,
    collections: { skills: { created: 1, updated: 0, unchanged: 2 } },
    globals: { created: 0, updated: 1, unchanged: 0 },
    media: { created: 0, updated: 0, unchanged: 0 },
    details: ['skills/unit-skill: would be created', 'global contact (bookingLabel): would be updated'],
  }

  it('prints counts only by default', () => {
    const text = formatReport(report, false)
    expect(text).toContain('Dry run: nothing was written.')
    expect(text).toMatch(/skills\s+created 1, updated 0, unchanged 2/)
    expect(text).not.toContain('unit-skill')
  })

  it('adds one line per record with --verbose', () => {
    expect(formatReport(report, true)).toContain('skills/unit-skill: would be created')
  })
})
