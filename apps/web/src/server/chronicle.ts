import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { CollectionSlug, GlobalSlug, Payload } from 'payload'

import { nextEntry, type What } from '@/content/chronicle'

type Doc = Record<string, unknown>
type Version = { version: Doc; updatedAt: string }

const titleOf = (doc: Doc): string => [doc.title, doc.name, doc.role].find((value): value is string => typeof value === 'string' && value !== '') ?? 'Untitled'
const quiet = { overrideAccess: true, depth: 0, pagination: false } as const

type Row = { record: string; title: string; at: string; what: What; said: Doc | null }

/** What one record's kept versions still know, then what visitors read today. Pure. */
export function pastOf(record: string, title: string, versions: readonly Version[], live: Doc | null, now = new Date()): Row[] {
  // Published as private: at that moment visitors lost it.
  const shown = (doc: Doc): Doc | null => (record.startsWith('global:') || doc.visibility === 'public' ? doc : null)
  const steps: { doc: Doc | null; at: string }[] = versions
    .filter(({ version }) => version._status === 'published')
    .map(({ version, updatedAt }) => ({ doc: shown(version), at: String(version.updatedAt ?? updatedAt) }))
    .sort((a, b) => a.at.localeCompare(b.at))
  // Today counts, whatever the versions say.
  steps.push({ doc: live, at: String(live?.updatedAt ?? now.toISOString()) })
  const rows: Row[] = []
  for (const { doc, at } of steps) {
    const entry = nextEntry(rows.at(-1) ?? null, doc)
    if (entry) rows.push({ record, title, at, ...entry })
  }
  return rows
}

/**
 * The beginning of the chronicle (ADR-0048). A record that has entries is left
 * alone, so it can run any number of times. Written at once or not at all: a
 * line that drops in the middle leaves nothing half known.
 */
export async function beginChronicle(payload: Payload): Promise<{ records: number; entries: number }> {
  const known = new Set((await payload.find({ collection: 'chronicle', ...quiet, select: { record: true } })).docs.map(({ record }) => record))
  const rows: Row[] = []
  const begin = (record: string, title: string, versions: Version[], live: Doc | null) => {
    if (!known.has(record)) rows.push(...pastOf(record, title, versions, live))
  }
  for (const { slug, versions } of payload.config.collections) {
    if (!versions || !payload.collections[slug].config.flattenedFields.some((field) => 'name' in field && field.name === 'visibility')) continue
    const collection = slug as CollectionSlug
    const [{ docs }, kept] = await Promise.all([payload.find({ collection, ...quiet, draft: false }), payload.findVersions({ collection, ...quiet, where: { 'version._status': { equals: 'published' } } } as never)])
    const own = new Map<number, Version[]>()
    for (const version of kept.docs as unknown as (Version & { parent: number })[]) own.set(Number(version.parent), [...(own.get(Number(version.parent)) ?? []), version])
    for (const doc of docs as unknown as Doc[]) begin(`${slug}:${doc.id}`, titleOf(doc), own.get(Number(doc.id)) ?? [], doc._status === 'published' && doc.visibility === 'public' ? doc : null)
  }
  for (const { slug, label, versions } of payload.config.globals) {
    if (!versions) continue
    const live = (await payload.findGlobal({ slug: slug as GlobalSlug, depth: 0, draft: false, overrideAccess: true })) as unknown as Doc
    const found = await payload.findGlobalVersions({ slug: slug as GlobalSlug, ...quiet })
    begin(`global:${slug}`, typeof label === 'string' ? label : slug, found.docs as unknown as Version[], live?._status === 'published' ? live : null)
  }
  if (rows.length === 0) return { records: 0, entries: 0 }
  // In one piece: hundreds of rows, one by one, take minutes on a slow line.
  const { drizzle, tables } = payload.db as unknown as PostgresAdapter
  const PART = 100
  await drizzle.transaction(async (write) => {
    for (let at = 0; at < rows.length; at += PART) await write.insert(tables.chronicle).values(rows.slice(at, at + PART))
  })
  return { records: new Set(rows.map(({ record }) => record)).size, entries: rows.length }
}
