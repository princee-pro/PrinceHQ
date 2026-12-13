import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'

import type { CollectionSlug, Field, GlobalSlug, Payload, SanitizedConfig } from 'payload'

import { diagramGraphErrors, metricsWithoutSource } from '@/content/exhibit-rules'

// The content import (P2-01 section 5; docs/content/content-package.md).
//
// A content package is a folder: a package.json manifest, one or more *.json
// record files, and an optional media/ folder. The import checks the whole
// package first and writes nothing if anything is wrong. It then upserts
// every record by collection and slug through the Local API.
//
// It never publishes: every write is a draft, and a published record only
// ever gains a new draft version. A new record is private; an existing record
// keeps its current visibility (the import never writes that field on an
// update, so an owner's choice survives a re-import). It prints counts,
// and with --verbose the slugs; for globals it prints field names, never
// values (the Contact global holds the private email and WhatsApp number).

export const IMPORTABLE_COLLECTIONS = [
  'organizations',
  'skills',
  'projects',
  'credentials',
  'education',
  'experience',
  'notes',
  'decision-records',
] as const satisfies readonly CollectionSlug[]

export const IMPORTABLE_GLOBALS = [
  'profile',
  'site-settings',
  'wings',
  'contact',
  'profiles',
  'about',
] as const satisfies readonly GlobalSlug[]

type ImportableCollection = (typeof IMPORTABLE_COLLECTIONS)[number]
type ImportableGlobal = (typeof IMPORTABLE_GLOBALS)[number]

/** Keys a record may not carry: the import, the admin or Payload sets them. */
const FORBIDDEN_KEYS: Record<string, string> = {
  id: 'Payload assigns ids',
  _status: 'the import never publishes; it always writes drafts',
  visibility: 'new records are private and existing ones keep theirs; the owner sets visibility in the admin',
  verification: 'verification is set by the owner in the admin',
  createdAt: 'Payload sets timestamps',
  updatedAt: 'Payload sets timestamps',
  deletedAt: 'Payload sets timestamps',
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MEDIA_FILE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp|avif)$/
const CONTENT_FORMAT = 1
const quiet = { context: { disableRevalidate: true } } as const

export type ImportCounts = { created: number; updated: number; unchanged: number }
export type ImportReport = {
  dryRun: boolean
  collections: Partial<Record<ImportableCollection, ImportCounts>>
  globals: ImportCounts
  media: ImportCounts
  /** One line per record (slugs, or a global's field names). Printed with --verbose. */
  details: string[]
}

export class ContentPackageError extends Error {
  constructor(readonly problems: string[]) {
    super(`the content package has ${problems.length} problem${problems.length === 1 ? '' : 's'}`)
    this.name = 'ContentPackageError'
  }
}

// Placeholders put into the prepared data, replaced with ids at write time.
type Ref = { $ref: { collection: ImportableCollection; slug: string } }
type MediaRef = { $media: { file: string; alt: string } }

type PreparedRecord = {
  kind: 'collection'
  collection: ImportableCollection
  slug: string
  source: string
  data: Record<string, unknown>
}
type PreparedGlobal = { kind: 'global'; global: ImportableGlobal; source: string; data: Record<string, unknown> }
type Prepared = PreparedRecord | PreparedGlobal

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isRef = (value: unknown): value is Ref => isRecord(value) && isRecord(value.$ref)
const isMediaRef = (value: unknown): value is MediaRef => isRecord(value) && isRecord(value.$media)

// ---------------------------------------------------------------------------
// Reading the package

async function listJsonFiles(dir: string, root: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (relative(root, path) === 'media' || entry.name.startsWith('.')) continue
      files.push(...(await listJsonFiles(path, root)))
    } else if (entry.name.endsWith('.json') && relative(root, path) !== 'package.json') {
      files.push(path)
    }
  }
  return files.sort()
}

async function readJson(path: string, label: string, problems: string[]): Promise<unknown> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as unknown
  } catch {
    problems.push(`${label}: not valid JSON`)
    return undefined
  }
}

// ---------------------------------------------------------------------------
// Checking records against the Payload config

type Context = { problems: string[]; mediaFiles: Set<string> }

/** Named data fields, with rows, collapsibles, unnamed groups and unnamed tabs flattened away. */
function dataFields(fields: Field[]): Field[] {
  return fields.flatMap((field): Field[] => {
    if (field.type === 'ui') return []
    if (field.type === 'row' || field.type === 'collapsible') return dataFields(field.fields)
    if (field.type === 'group' && !('name' in field && field.name)) return dataFields(field.fields)
    if (field.type === 'tabs') {
      return field.tabs.flatMap((tab) =>
        'name' in tab && tab.name ? [{ type: 'group', name: tab.name, fields: tab.fields } as Field] : dataFields(tab.fields),
      )
    }
    return 'name' in field && field.name ? [field] : []
  })
}

const isMissing = (value: unknown) =>
  value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)

function optionValues(field: Field): string[] {
  if (field.type !== 'select' && field.type !== 'radio') return []
  return field.options.map((option) => (typeof option === 'string' ? option : option.value))
}

function prepareValue(field: Field, value: unknown, path: string, ctx: Context): unknown {
  const fail = (message: string) => {
    ctx.problems.push(`${path}: ${message}`)
    return undefined
  }
  if (value === null) return null
  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'email':
    case 'code': {
      if ('hasMany' in field && field.hasMany) {
        return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : fail('expected a list of text')
      }
      return typeof value === 'string' ? value : fail('expected text')
    }
    case 'number':
      return typeof value === 'number' && Number.isFinite(value) ? value : fail('expected a number')
    case 'checkbox':
      return typeof value === 'boolean' ? value : fail('expected true or false')
    case 'date': {
      if (typeof value !== 'string' || Number.isNaN(new Date(value).getTime())) return fail('expected a date (ISO 8601)')
      return new Date(value).toISOString()
    }
    case 'select':
    case 'radio': {
      const allowed = optionValues(field)
      const values = 'hasMany' in field && field.hasMany ? value : [value]
      if (!Array.isArray(values)) return fail('expected a list of options')
      const unknown = values.filter((item) => typeof item !== 'string' || !allowed.includes(item))
      if (unknown.length > 0) return fail(`not one of the allowed options (${allowed.join(', ')})`)
      return value
    }
    case 'richText':
    case 'json':
      return isRecord(value) || Array.isArray(value) ? value : fail('expected a JSON object')
    case 'relationship': {
      const target = field.relationTo
      if (typeof target !== 'string' || !(IMPORTABLE_COLLECTIONS as readonly string[]).includes(target)) {
        return fail('this relationship cannot be set by import')
      }
      const toRef = (slug: unknown, at: string): Ref | undefined => {
        if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) {
          ctx.problems.push(`${at}: expected the slug of a ${target} record`)
          return undefined
        }
        return { $ref: { collection: target as ImportableCollection, slug } }
      }
      if (field.hasMany) {
        if (!Array.isArray(value)) return fail(`expected a list of ${target} slugs`)
        return value.map((slug, index) => toRef(slug, `${path}[${index}]`))
      }
      return toRef(value, path)
    }
    case 'upload': {
      if (field.relationTo !== 'media' || ('hasMany' in field && field.hasMany)) {
        return fail('this upload cannot be set by import')
      }
      if (!isRecord(value) || typeof value.file !== 'string' || typeof value.alt !== 'string' || value.alt.trim() === '') {
        return fail('expected { "file": "<name in media/>", "alt": "<text>" }')
      }
      const unknownKeys = Object.keys(value).filter((key) => key !== 'file' && key !== 'alt')
      if (unknownKeys.length > 0) return fail(`unknown keys ${unknownKeys.join(', ')}`)
      if (!MEDIA_FILE_PATTERN.test(value.file)) {
        return fail('the file must be a plain .jpg, .png, .webp or .avif name inside media/')
      }
      if (!ctx.mediaFiles.has(value.file)) return fail(`media/${value.file} is not in the package`)
      return { $media: { file: value.file, alt: value.alt.trim() } } satisfies MediaRef
    }
    case 'group':
      return isRecord(value) ? prepareFields(field.fields, value, path, ctx) : fail('expected an object')
    case 'array': {
      if (!Array.isArray(value)) return fail('expected a list')
      return value.map((row, index) =>
        isRecord(row) ? prepareFields(field.fields, row, `${path}[${index}]`, ctx) : fail(`[${index}] expected an object`),
      )
    }
    case 'blocks': {
      if (!Array.isArray(value)) return fail('expected a list of blocks')
      const blocks = (field.blocks ?? []).filter((block): block is Exclude<typeof block, string> => typeof block !== 'string')
      return value.map((row, index) => {
        const at = `${path}[${index}]`
        if (!isRecord(row)) return fail(`[${index}] expected a block object`)
        const block = blocks.find((candidate) => candidate.slug === row.blockType)
        if (!block) {
          ctx.problems.push(`${at}: unknown blockType (expected one of ${blocks.map((candidate) => candidate.slug).join(', ')})`)
          return undefined
        }
        const { blockType, ...rest } = row
        // Honesty rules that drafts would otherwise skip (P2-01 section 3).
        if (blockType === 'metrics') {
          for (const position of metricsWithoutSource(rest.items)) {
            ctx.problems.push(`${at}.items[${position - 1}]: a metric needs a source`)
          }
        }
        if (blockType === 'diagram') {
          for (const error of diagramGraphErrors(rest.graph)) ctx.problems.push(`${at}.graph: ${error}`)
        }
        return { blockType, ...prepareFields(block.fields, rest, at, ctx) }
      })
    }
    default:
      return fail(`fields of type "${field.type}" cannot be imported`)
  }
}

function prepareFields(fields: Field[], data: Record<string, unknown>, path: string, ctx: Context): Record<string, unknown> {
  const named = dataFields(fields)
  const byName = new Map(named.map((field) => [('name' in field ? field.name : '') as string, field]))
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    const at = path ? `${path}.${key}` : key
    if (key in FORBIDDEN_KEYS) {
      ctx.problems.push(`${at}: not allowed (${FORBIDDEN_KEYS[key]})`)
      continue
    }
    const field = byName.get(key)
    if (!field) {
      ctx.problems.push(`${at}: unknown field`)
      continue
    }
    const prepared = prepareValue(field, value, at, ctx)
    if (prepared !== undefined) result[key] = prepared
  }
  for (const field of named) {
    const name = 'name' in field ? field.name : ''
    if (name in FORBIDDEN_KEYS) continue
    const required = 'required' in field && field.required === true
    const hasDefault = 'defaultValue' in field && field.defaultValue !== undefined
    if (required && !hasDefault && isMissing(data[name])) {
      ctx.problems.push(`${path ? `${path}.` : ''}${name}: required field is missing`)
    }
  }
  return result
}

// ---------------------------------------------------------------------------
// Comparing and writing

/** Whether every value in `incoming` is already in `existing` (Payload adds ids and defaults). */
function isSubset(incoming: unknown, existing: unknown): boolean {
  if (incoming === null || incoming === undefined) return existing === null || existing === undefined || existing === ''
  if (Array.isArray(incoming)) {
    return (
      Array.isArray(existing) &&
      existing.length === incoming.length &&
      incoming.every((item, index) => isSubset(item, existing[index]))
    )
  }
  if (isRecord(incoming)) {
    return isRecord(existing) && Object.entries(incoming).every(([key, value]) => isSubset(value, existing[key]))
  }
  if (isRecord(existing) && 'id' in existing) return existing.id === incoming
  return incoming === existing
}

type Resolver = { ids: Map<string, number>; pendingInPackage: Set<string>; mediaIds: Map<string, number> }

const refKey = (collection: string, slug: string) => `${collection}/${slug}`

/**
 * Replaces placeholders with ids. In a dry run a reference to a record the
 * package would create has no id yet and becomes null. In a real import every
 * reference must resolve (step 4 checked them and the write order puts targets
 * first), so an unresolved one stops the import instead of writing null.
 */
function materialise(value: unknown, resolver: Resolver, dryRun: boolean): unknown {
  const resolved = (id: number | undefined, what: string) => {
    if (id === undefined && !dryRun) throw new Error(`internal: ${what} was not written before a record that refers to it`)
    return id ?? null
  }
  if (isRef(value)) return resolved(resolver.ids.get(refKey(value.$ref.collection, value.$ref.slug)), refKey(value.$ref.collection, value.$ref.slug))
  if (isMediaRef(value)) return resolved(resolver.mediaIds.get(value.$media.file), `media/${value.$media.file}`)
  if (Array.isArray(value)) return value.map((item) => materialise(item, resolver, dryRun))
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, materialise(item, resolver, dryRun)]))
  }
  return value
}

function collectRefs(value: unknown, refs: Ref[], media: MediaRef[]): void {
  if (isRef(value)) refs.push(value)
  else if (isMediaRef(value)) media.push(value)
  else if (Array.isArray(value)) for (const item of value) collectRefs(item, refs, media)
  else if (isRecord(value)) for (const item of Object.values(value)) collectRefs(item, refs, media)
}

const ORDER: Record<ImportableCollection, number> = {
  organizations: 0,
  skills: 1,
  projects: 2,
  credentials: 3,
  education: 4,
  experience: 5,
  notes: 6,
  'decision-records': 7,
}

function writeOrder(a: PreparedRecord, b: PreparedRecord): number {
  const byCollection = ORDER[a.collection] - ORDER[b.collection]
  if (byCollection !== 0) return byCollection
  // A programme before its courses, so a course's parent resolves.
  const programFirst = Number(b.data.kind === 'program') - Number(a.data.kind === 'program')
  return programFirst || a.slug.localeCompare(b.slug)
}

async function findBySlug(payload: Payload, collection: ImportableCollection, slug: string) {
  const result = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    draft: true,
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
  })
  return (result.docs[0] as unknown as Record<string, unknown> | undefined) ?? null
}

const emptyCounts = (): ImportCounts => ({ created: 0, updated: 0, unchanged: 0 })

// ---------------------------------------------------------------------------
// Checking a package (steps 1 to 3): files and the Payload config only, no database.

export type CheckedPackage = { folder: string; prepared: Prepared[] }

export async function checkContentPackage(config: SanitizedConfig, folderPath: string): Promise<CheckedPackage> {
  const folder = resolve(folderPath)
  const problems: string[] = []
  if (!existsSync(folder)) throw new ContentPackageError(['the folder does not exist'])

  // 1. The manifest.
  const manifestPath = join(folder, 'package.json')
  if (!existsSync(manifestPath)) {
    problems.push('package.json: missing (every content package needs a manifest)')
  } else {
    const manifest = await readJson(manifestPath, 'package.json', problems)
    if (manifest !== undefined) {
      if (!isRecord(manifest) || typeof manifest.name !== 'string' || manifest.name.trim() === '') {
        problems.push('package.json: needs a "name"')
      }
      if (!isRecord(manifest) || manifest.contentFormat !== CONTENT_FORMAT) {
        problems.push(`package.json: "contentFormat" must be ${CONTENT_FORMAT}`)
      }
    }
  }

  // 2. The media files on offer.
  const mediaDir = join(folder, 'media')
  const mediaFiles = new Set(
    existsSync(mediaDir)
      ? (await readdir(mediaDir, { withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name)
      : [],
  )
  const ctx: Context = { problems, mediaFiles }

  // 3. Every record, checked against the Payload config.
  const prepared: Prepared[] = []
  const seen = new Set<string>()
  for (const file of await listJsonFiles(folder, folder)) {
    const label = relative(folder, file).replaceAll('\\', '/')
    const parsed = await readJson(file, label, problems)
    if (parsed === undefined) continue
    const entries = Array.isArray(parsed) ? parsed : [parsed]
    entries.forEach((entry, index) => {
      const source = Array.isArray(parsed) ? `${label}[${index}]` : label
      if (!isRecord(entry)) {
        problems.push(`${source}: a record must be a JSON object`)
        return
      }
      const { collection, global, slug, ...fields } = entry
      if (collection !== undefined && global !== undefined) {
        problems.push(`${source}: give "collection" or "global", not both`)
        return
      }
      if (global !== undefined) {
        if (typeof global !== 'string' || !(IMPORTABLE_GLOBALS as readonly string[]).includes(global)) {
          problems.push(`${source}: "global" must be one of ${IMPORTABLE_GLOBALS.join(', ')}`)
          return
        }
        if (slug !== undefined) problems.push(`${source}: a global has no slug`)
        const key = `global:${global}`
        if (seen.has(key)) problems.push(`${source}: the global ${global} appears twice in the package`)
        seen.add(key)
        const globalConfig = config.globals.find((candidate) => candidate.slug === global)
        if (!globalConfig) return
        prepared.push({
          kind: 'global',
          global: global as ImportableGlobal,
          source,
          data: prepareFields(globalConfig.fields, fields, source, ctx),
        })
        return
      }
      if (typeof collection !== 'string' || !(IMPORTABLE_COLLECTIONS as readonly string[]).includes(collection)) {
        problems.push(`${source}: "collection" must be one of ${IMPORTABLE_COLLECTIONS.join(', ')}`)
        return
      }
      if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) {
        problems.push(`${source}: needs a "slug" of lower-case letters, digits and single hyphens`)
        return
      }
      const key = refKey(collection, slug)
      if (seen.has(key)) problems.push(`${source}: ${key} appears twice in the package`)
      seen.add(key)
      const collectionConfig = config.collections.find((candidate) => candidate.slug === collection)
      if (!collectionConfig) return
      prepared.push({
        kind: 'collection',
        collection: collection as ImportableCollection,
        slug,
        source,
        data: prepareFields(collectionConfig.fields, { slug, ...fields }, source, ctx),
      })
    })
  }
  if (prepared.length === 0 && problems.length === 0) problems.push('the package has no records')
  if (problems.length > 0) throw new ContentPackageError(problems)
  return { folder, prepared }
}

// ---------------------------------------------------------------------------
// The import

export async function importContentPackage(
  payload: Payload,
  folderPath: string,
  { dryRun }: { dryRun: boolean },
): Promise<ImportReport> {
  const { folder, prepared } = await checkContentPackage(payload.config, folderPath)
  const problems: string[] = []

  // 4. Every reference must point at a record that exists or is in the package.
  const resolver: Resolver = { ids: new Map(), pendingInPackage: new Set(), mediaIds: new Map() }
  const records = prepared.filter((item): item is PreparedRecord => item.kind === 'collection').sort(writeOrder)
  const globals = prepared.filter((item): item is PreparedGlobal => item.kind === 'global')
  const existing = new Map<string, Record<string, unknown> | null>()
  for (const record of records) {
    const key = refKey(record.collection, record.slug)
    const doc = await findBySlug(payload, record.collection, record.slug)
    existing.set(key, doc)
    if (doc) resolver.ids.set(key, Number(doc.id))
    else resolver.pendingInPackage.add(key)
  }
  const media: MediaRef[] = []
  for (const item of prepared) {
    const refs: Ref[] = []
    collectRefs(item.data, refs, media)
    for (const ref of refs) {
      const key = refKey(ref.$ref.collection, ref.$ref.slug)
      if (resolver.ids.has(key) || resolver.pendingInPackage.has(key)) continue
      const doc = await findBySlug(payload, ref.$ref.collection, ref.$ref.slug)
      if (doc) resolver.ids.set(key, Number(doc.id))
      else problems.push(`${item.source}: refers to ${key}, which is neither in the database nor in the package`)
    }
  }
  if (problems.length > 0) throw new ContentPackageError(problems)

  // 5. Media, then records in dependency order, then globals.
  const report: ImportReport = { dryRun, collections: {}, globals: emptyCounts(), media: emptyCounts(), details: [] }
  for (const file of new Set(media.map((ref) => ref.$media.file))) {
    const alt = media.find((ref) => ref.$media.file === file)?.$media.alt ?? file
    const found = await payload.find({
      collection: 'media',
      where: { filename: { equals: file } },
      depth: 0,
      limit: 1,
      pagination: false,
      overrideAccess: true,
    })
    const doc = found.docs[0]
    if (doc) {
      resolver.mediaIds.set(file, doc.id)
      report.media.unchanged += 1
      report.details.push(`media/${file}: unchanged`)
      continue
    }
    report.media.created += 1
    report.details.push(`media/${file}: ${dryRun ? 'would be created' : 'created'}`)
    if (dryRun) continue
    // Media re-encodes every upload, which strips EXIF and other metadata.
    const created = await payload.create({
      collection: 'media',
      data: { alt, visibility: 'private' },
      filePath: join(folder, 'media', file),
      overrideAccess: true,
      ...quiet,
    })
    resolver.mediaIds.set(file, created.id)
  }

  for (const record of records) {
    const key = refKey(record.collection, record.slug)
    const counts = (report.collections[record.collection] ??= emptyCounts())
    const current = existing.get(key) ?? null
    const data = materialise(record.data, resolver, dryRun) as Record<string, unknown>
    if (current && isSubset(data, current)) {
      counts.unchanged += 1
      report.details.push(`${key}: unchanged`)
      continue
    }
    const outcome = current ? 'updated' : 'created'
    counts[outcome] += 1
    report.details.push(`${key}: ${dryRun ? `would be ${outcome}` : outcome}`)
    if (dryRun) continue
    // The Local API's overloads cannot be resolved for a union of slugs; the data was checked above.
    // An update sends no visibility, so Payload keeps the record's current value; only a new record is private.
    const saved = current
      ? await payload.update({
          collection: record.collection,
          id: Number(current.id),
          data: { ...data, _status: 'draft' } as never,
          draft: true,
          overrideAccess: true,
          ...quiet,
        })
      : await payload.create({
          collection: record.collection,
          data: { ...data, visibility: 'private', _status: 'draft' } as never,
          draft: true,
          overrideAccess: true,
          ...quiet,
        })
    resolver.ids.set(key, Number((saved as { id: number }).id))
  }

  for (const item of globals) {
    const data = materialise(item.data, resolver, dryRun) as Record<string, unknown>
    const current = (await payload.findGlobal({ slug: item.global, draft: true, depth: 0, overrideAccess: true })) as unknown
    const fieldNames = Object.keys(data).join(', ')
    if (isSubset(data, current)) {
      report.globals.unchanged += 1
      report.details.push(`global ${item.global} (${fieldNames}): unchanged`)
      continue
    }
    report.globals.updated += 1
    report.details.push(`global ${item.global} (${fieldNames}): ${dryRun ? 'would be updated' : 'updated'}`)
    if (dryRun) continue
    // Every importable global has drafts: write a draft, never publish.
    await payload.updateGlobal({
      slug: item.global,
      data: { ...data, _status: 'draft' } as never,
      draft: true,
      overrideAccess: true,
      ...quiet,
    })
  }

  return report
}

/** The summary the command prints: counts only, plus one line per record with --verbose. */
export function formatReport(report: ImportReport, verbose: boolean): string {
  const line = (label: string, counts: ImportCounts) =>
    `  ${label.padEnd(18)} created ${counts.created}, updated ${counts.updated}, unchanged ${counts.unchanged}`
  const lines = [
    report.dryRun
      ? 'Dry run: nothing was written.'
      : 'Import finished: drafts only; new records are private, existing records keep their visibility.',
  ]
  for (const collection of IMPORTABLE_COLLECTIONS) {
    const counts = report.collections[collection]
    if (counts) lines.push(line(collection, counts))
  }
  if (report.media.created + report.media.unchanged > 0) lines.push(line('media', report.media))
  if (report.globals.updated + report.globals.unchanged > 0) lines.push(line('globals', report.globals))
  if (verbose) lines.push('', ...report.details.map((detail) => `  ${detail}`))
  return lines.join('\n')
}
