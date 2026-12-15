import { constants } from 'node:fs'
import { lstat, open, readdir, readFile, realpath } from 'node:fs/promises'
import { extname, join, relative, resolve } from 'node:path'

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
// update, so an owner's choice survives a re-import). Output identifies
// records by position and reports only schema field names and outcomes.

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
const FORBIDDEN_KEYS = new Set(['id', '_status', 'visibility', 'verification', 'createdAt', 'updatedAt', 'deletedAt'])

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MEDIA_FILE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp|avif)$/
const MEDIA_MIME_TYPES: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
}
const CONTENT_FORMAT = 1
const quiet = { context: { disableRevalidate: true } } as const

export type ImportCounts = { created: number; updated: number; unchanged: number }
export type ImportReport = {
  dryRun: boolean
  collections: Partial<Record<ImportableCollection, ImportCounts>>
  globals: ImportCounts
  media: ImportCounts
  /** One line per record, with the position and applicable schema field names. */
  details: string[]
}

export class ContentPackageError extends Error {
  constructor(readonly problems: string[]) {
    super(`the content package has ${problems.length} problem${problems.length === 1 ? '' : 's'}`)
    this.name = 'ContentPackageError'
  }
}

// Only schema validation creates these placeholders. The opaque wrapper also
// stops traversal at a rich-text or JSON field, regardless of its contents.
class Ref {
  constructor(readonly collection: ImportableCollection, readonly slug: string, readonly path: string) {}
}

class MediaRef {
  constructor(readonly file: string, readonly alt: string, readonly path: string) {}
}

class OpaqueJson {
  constructor(readonly value: unknown) {}
}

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

const isImportableCollection = (value: unknown): value is ImportableCollection =>
  (IMPORTABLE_COLLECTIONS as readonly unknown[]).includes(value)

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
    problems.push(`${label}: JSON_INVALID`)
    return undefined
  }
}

// ---------------------------------------------------------------------------
// Checking media paths

async function pathInfo(path: string) {
  try {
    return await lstat(path, { bigint: true })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

async function checkedMediaDirectory(folder: string): Promise<string | null> {
  const path = join(folder, 'media')
  const stat = await pathInfo(path)
  if (!stat) return null
  if (stat.isDirectory() && !stat.isSymbolicLink()) {
    const canonical = await realpath(path)
    if (relative(path, canonical) === '') return canonical
  }
  throw new ContentPackageError(['media: MEDIA_DIRECTORY_UNSAFE'])
}

async function checkedMediaFile(folder: string, directory: string, file: string, location: string) {
  const unsafe = () => new ContentPackageError([`${location}: MEDIA_FILE_UNSAFE`])
  if ((await checkedMediaDirectory(folder)) !== directory) throw unsafe()
  const path = join(directory, file)
  const stat = await pathInfo(path)
  if (!stat?.isFile() || stat.isSymbolicLink()) throw unsafe()
  const canonical = await realpath(path)
  if (relative(path, canonical) !== '') throw unsafe()
  return { canonical, stat }
}

async function readCheckedMedia(folder: string, directory: string, reference: MediaRef, mimetype: string) {
  const { file, path } = reference
  const checked = await checkedMediaFile(folder, directory, file, path)
  const flags = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0)
  const handle = await open(checked.canonical, flags)
  try {
    // Match the open handle against checks on both sides of open, so Payload
    // receives bytes from that checked handle even if the path changes later.
    const opened = await handle.stat({ bigint: true })
    const current = await checkedMediaFile(folder, directory, file, path)
    const sameFile = (stat: typeof opened) => stat.dev === opened.dev && stat.ino === opened.ino
    if (!opened.isFile() || !sameFile(checked.stat) || !sameFile(current.stat)) {
      throw new ContentPackageError([`${path}: MEDIA_FILE_UNSAFE`])
    }
    const data = await handle.readFile()
    return { data, name: file, mimetype, size: data.length }
  } finally {
    await handle.close()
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
  const fail = (code: string, at = path) => {
    ctx.problems.push(`${at}: ${code}`)
    return undefined
  }
  if (value === null) return null
  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'email':
    case 'code': {
      if ('hasMany' in field && field.hasMany) {
        return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : fail('TEXT_LIST_EXPECTED')
      }
      return typeof value === 'string' ? value : fail('TEXT_EXPECTED')
    }
    case 'number':
      return typeof value === 'number' && Number.isFinite(value) ? value : fail('NUMBER_EXPECTED')
    case 'checkbox':
      return typeof value === 'boolean' ? value : fail('BOOLEAN_EXPECTED')
    case 'date': {
      if (typeof value !== 'string' || Number.isNaN(new Date(value).getTime())) return fail('DATE_EXPECTED')
      return new Date(value).toISOString()
    }
    case 'select':
    case 'radio': {
      const allowed = optionValues(field)
      const values = 'hasMany' in field && field.hasMany ? value : [value]
      if (!Array.isArray(values)) return fail('OPTION_LIST_EXPECTED')
      const unknown = values.filter((item) => typeof item !== 'string' || !allowed.includes(item))
      if (unknown.length > 0) return fail('OPTION_INVALID')
      return value
    }
    case 'richText':
    case 'json':
      return isRecord(value) || Array.isArray(value) ? new OpaqueJson(value) : fail('JSON_OBJECT_EXPECTED')
    case 'relationship': {
      const target = field.relationTo
      if (!isImportableCollection(target)) {
        return fail('RELATION_TARGET_FORBIDDEN')
      }
      const toRef = (slug: unknown, at: string) =>
        typeof slug === 'string' && SLUG_PATTERN.test(slug) ? new Ref(target, slug, at) : fail('RELATION_SLUG_INVALID', at)
      if (field.hasMany) {
        if (!Array.isArray(value)) return fail('RELATION_LIST_EXPECTED')
        return value.map((slug, index) => toRef(slug, `${path}[${index}]`))
      }
      return toRef(value, path)
    }
    case 'upload': {
      if (field.relationTo !== 'media' || ('hasMany' in field && field.hasMany)) {
        return fail('UPLOAD_TARGET_FORBIDDEN')
      }
      if (!isRecord(value) || typeof value.file !== 'string' || typeof value.alt !== 'string' || value.alt.trim() === '') {
        return fail('MEDIA_REFERENCE_INVALID')
      }
      const unknownKeys = Object.keys(value).filter((key) => key !== 'file' && key !== 'alt')
      if (unknownKeys.length > 0) return fail('MEDIA_KEY_UNKNOWN')
      if (!MEDIA_FILE_PATTERN.test(value.file)) {
        return fail('MEDIA_NAME_INVALID', `${path}.file`)
      }
      if (!ctx.mediaFiles.has(value.file)) return fail('MEDIA_FILE_MISSING', `${path}.file`)
      return new MediaRef(value.file, value.alt.trim(), `${path}.file`)
    }
    case 'group':
      return isRecord(value) ? prepareFields(field.fields, value, path, ctx) : fail('OBJECT_EXPECTED')
    case 'array': {
      if (!Array.isArray(value)) return fail('LIST_EXPECTED')
      return value.map((row, index) =>
        isRecord(row) ? prepareFields(field.fields, row, `${path}[${index}]`, ctx) : fail('OBJECT_EXPECTED', `${path}[${index}]`),
      )
    }
    case 'blocks': {
      if (!Array.isArray(value)) return fail('BLOCK_LIST_EXPECTED')
      const blocks = (field.blocks ?? []).filter((block): block is Exclude<typeof block, string> => typeof block !== 'string')
      return value.map((row, index) => {
        const at = `${path}[${index}]`
        if (!isRecord(row)) return fail('BLOCK_OBJECT_EXPECTED', at)
        const block = blocks.find((candidate) => candidate.slug === row.blockType)
        if (!block) return fail('BLOCK_TYPE_UNKNOWN', `${at}.blockType`)
        const { blockType, ...rest } = row
        // Honesty rules that drafts would otherwise skip (P2-01 section 3).
        if (blockType === 'metrics') {
          for (const position of metricsWithoutSource(rest.items)) {
            fail('METRIC_SOURCE_REQUIRED', `${at}.items[${position - 1}].source`)
          }
        }
        if (blockType === 'diagram' && diagramGraphErrors(rest.graph).length > 0) {
          fail('DIAGRAM_INVALID', `${at}.graph`)
        }
        return { blockType, ...prepareFields(block.fields, rest, at, ctx) }
      })
    }
    default:
      return fail('FIELD_TYPE_UNSUPPORTED')
  }
}

function prepareFields(fields: Field[], data: Record<string, unknown>, path: string, ctx: Context): Record<string, unknown> {
  const named = dataFields(fields)
  const byName = new Map(named.map((field) => [('name' in field ? field.name : '') as string, field]))
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    if (FORBIDDEN_KEYS.has(key)) {
      ctx.problems.push(`${path}.${key}: FIELD_FORBIDDEN`)
      continue
    }
    const field = byName.get(key)
    if (!field) {
      ctx.problems.push(`${path}: FIELD_UNKNOWN`)
      continue
    }
    const prepared = prepareValue(field, value, `${path}.${key}`, ctx)
    if (prepared !== undefined) result[key] = prepared
  }
  for (const field of named) {
    const name = 'name' in field ? field.name : ''
    if (FORBIDDEN_KEYS.has(name ?? '')) continue
    const required = 'required' in field && field.required === true
    const hasDefault = 'defaultValue' in field && field.defaultValue !== undefined
    if (required && !hasDefault && isMissing(data[name])) {
      ctx.problems.push(`${path}.${name}: FIELD_REQUIRED`)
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
  const resolved = (id: number | undefined, path: string) => {
    if (id === undefined && !dryRun) throw new ContentPackageError([`${path}: REFERENCE_UNRESOLVED`])
    return id ?? null
  }
  if (value instanceof Ref) return resolved(resolver.ids.get(refKey(value.collection, value.slug)), value.path)
  if (value instanceof MediaRef) return resolved(resolver.mediaIds.get(value.file), value.path)
  if (value instanceof OpaqueJson) return value.value
  if (Array.isArray(value)) return value.map((item) => materialise(item, resolver, dryRun))
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, materialise(item, resolver, dryRun)]))
  }
  return value
}

function collectRefs(value: unknown, refs: Ref[], media: Map<string, MediaRef>): void {
  if (value instanceof OpaqueJson) return
  if (value instanceof Ref) refs.push(value)
  else if (value instanceof MediaRef) {
    if (!media.has(value.file)) media.set(value.file, value)
  } else if (Array.isArray(value)) for (const item of value) collectRefs(item, refs, media)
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

async function findBySlug(payload: Payload, collection: ImportableCollection, slug: string, path: string) {
  if (!isImportableCollection(collection) || !SLUG_PATTERN.test(slug)) {
    throw new ContentPackageError([`${path}: COLLECTION_REFERENCE_INVALID`])
  }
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

export type CheckedPackage = {
  folder: string
  prepared: Prepared[]
  mediaDirectory: string | null
  mediaFiles: Set<string>
}

export async function checkContentPackage(config: SanitizedConfig, folderPath: string): Promise<CheckedPackage> {
  const path = resolve(folderPath)
  if (!(await pathInfo(path))) throw new ContentPackageError(['package: PACKAGE_MISSING'])
  const folder = await realpath(path)
  if (!(await pathInfo(folder))?.isDirectory()) throw new ContentPackageError(['package: PACKAGE_DIRECTORY_EXPECTED'])
  const problems: string[] = []

  // 1. The manifest.
  const manifestPath = join(folder, 'package.json')
  if (!(await pathInfo(manifestPath))) {
    problems.push('manifest: MANIFEST_REQUIRED')
  } else {
    const manifest = await readJson(manifestPath, 'manifest', problems)
    if (manifest !== undefined) {
      if (!isRecord(manifest) || typeof manifest.name !== 'string' || manifest.name.trim() === '') {
        problems.push('manifest.name: MANIFEST_NAME_REQUIRED')
      }
      if (!isRecord(manifest) || manifest.contentFormat !== CONTENT_FORMAT) {
        problems.push('manifest.contentFormat: MANIFEST_FORMAT_UNSUPPORTED')
      }
    }
  }

  // 2. Check the media directory and every file before looking at records.
  const mediaDirectory = await checkedMediaDirectory(folder)
  const mediaFiles = new Set<string>()
  if (mediaDirectory) {
    const entries = await readdir(mediaDirectory, { withFileTypes: true })
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    for (const [index, entry] of entries.entries()) {
      if (entry.isDirectory()) continue
      await checkedMediaFile(folder, mediaDirectory, entry.name, `media[${index}]`)
      mediaFiles.add(entry.name)
    }
  }
  const ctx: Context = { problems, mediaFiles }

  // 3. Every record, checked against the Payload config.
  const prepared: Prepared[] = []
  const seen = new Set<string>()
  const files = await listJsonFiles(folder, folder)
  for (const [fileIndex, file] of files.entries()) {
    const label = `records[${fileIndex}]`
    const parsed = await readJson(file, label, problems)
    if (parsed === undefined) continue
    const entries = Array.isArray(parsed) ? parsed : [parsed]
    entries.forEach((entry, index) => {
      const source = `${label}[${index}]`
      if (!isRecord(entry)) {
        problems.push(`${source}: RECORD_OBJECT_EXPECTED`)
        return
      }
      const { collection, global, slug, ...fields } = entry
      if (collection !== undefined && global !== undefined) {
        problems.push(`${source}: RECORD_KIND_AMBIGUOUS`)
        return
      }
      if (global !== undefined) {
        if (typeof global !== 'string' || !(IMPORTABLE_GLOBALS as readonly string[]).includes(global)) {
          problems.push(`${source}.global: GLOBAL_UNKNOWN`)
          return
        }
        if (slug !== undefined) problems.push(`${source}.slug: GLOBAL_SLUG_FORBIDDEN`)
        const key = `global:${global}`
        if (seen.has(key)) problems.push(`${source}.global: GLOBAL_DUPLICATE`)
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
      if (!isImportableCollection(collection)) {
        problems.push(`${source}.collection: COLLECTION_UNKNOWN`)
        return
      }
      if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) {
        problems.push(`${source}.slug: SLUG_INVALID`)
        return
      }
      const key = refKey(collection, slug)
      if (seen.has(key)) problems.push(`${source}.slug: RECORD_DUPLICATE`)
      seen.add(key)
      const collectionConfig = config.collections.find((candidate) => candidate.slug === collection)
      if (!collectionConfig) return
      prepared.push({
        kind: 'collection',
        collection,
        slug,
        source,
        data: prepareFields(collectionConfig.fields, { slug, ...fields }, source, ctx),
      })
    })
  }
  if (prepared.length === 0 && problems.length === 0) problems.push('package: RECORDS_REQUIRED')
  if (problems.length > 0) throw new ContentPackageError(problems)
  return { folder, prepared, mediaDirectory, mediaFiles }
}

// ---------------------------------------------------------------------------
// The import

export async function importContentPackage(
  payload: Payload,
  folderPath: string,
  { dryRun }: { dryRun: boolean },
): Promise<ImportReport> {
  const { folder, prepared, mediaDirectory, mediaFiles } = await checkContentPackage(payload.config, folderPath)
  const problems: string[] = []

  // 4. Every reference must point at a record that exists or is in the package.
  const resolver: Resolver = { ids: new Map(), pendingInPackage: new Set(), mediaIds: new Map() }
  const records = prepared.filter((item): item is PreparedRecord => item.kind === 'collection').sort(writeOrder)
  const globals = prepared.filter((item): item is PreparedGlobal => item.kind === 'global')
  const existing = new Map<string, Record<string, unknown> | null>()
  for (const record of records) {
    const key = refKey(record.collection, record.slug)
    const doc = await findBySlug(payload, record.collection, record.slug, `${record.source}.slug`)
    existing.set(key, doc)
    if (doc) resolver.ids.set(key, Number(doc.id))
    else resolver.pendingInPackage.add(key)
  }
  const media = new Map<string, MediaRef>()
  for (const item of prepared) {
    const refs: Ref[] = []
    collectRefs(item.data, refs, media)
    for (const ref of refs) {
      const key = refKey(ref.collection, ref.slug)
      if (resolver.ids.has(key) || resolver.pendingInPackage.has(key)) continue
      const doc = await findBySlug(payload, ref.collection, ref.slug, ref.path)
      if (doc) resolver.ids.set(key, Number(doc.id))
      else problems.push(`${ref.path}: RELATION_RECORD_MISSING`)
    }
  }
  if (problems.length > 0) throw new ContentPackageError(problems)

  // 5. Media, then records in dependency order, then globals.
  const report: ImportReport = { dryRun, collections: {}, globals: emptyCounts(), media: emptyCounts(), details: [] }
  for (const reference of media.values()) {
    const { file, alt, path } = reference
    const mimetype = MEDIA_MIME_TYPES[extname(file)]
    if (!mediaDirectory || !MEDIA_FILE_PATTERN.test(file) || !mimetype || !mediaFiles.has(file)) {
      throw new ContentPackageError([`${path}: MEDIA_REFERENCE_INVALID`])
    }
    await checkedMediaFile(folder, mediaDirectory, file, path)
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
      report.details.push(`${path}: unchanged`)
      continue
    }
    report.media.created += 1
    report.details.push(`${path}: ${dryRun ? 'would be created' : 'created'}`)
    if (dryRun) continue
    // Media re-encodes every upload, which strips EXIF and other metadata.
    const created = await payload.create({
      collection: 'media',
      data: { alt, visibility: 'private' },
      file: await readCheckedMedia(folder, mediaDirectory, reference, mimetype),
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
      report.details.push(`${record.source}: unchanged`)
      continue
    }
    const outcome = current ? 'updated' : 'created'
    counts[outcome] += 1
    report.details.push(`${record.source}: ${dryRun ? `would be ${outcome}` : outcome}`)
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
      report.details.push(`${item.source} (${fieldNames}): unchanged`)
      continue
    }
    report.globals.updated += 1
    report.details.push(`${item.source} (${fieldNames}): ${dryRun ? 'would be updated' : 'updated'}`)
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
