import type { CollectionSlug, GlobalSlug, Payload } from 'payload'

import { nextEntry, type What } from '@/content/chronicle'

type Doc = Record<string, unknown>
type Version = { version: Doc; updatedAt: string }

const titleOf = (doc: Doc): string => [doc.title, doc.name, doc.role].find((value): value is string => typeof value === 'string' && value !== '') ?? 'Untitled'
const quiet = { overrideAccess: true, depth: 0, pagination: false } as const

/**
 * The beginning of the chronicle (ADR-0048): what the kept versions still know
 * of the time before there was one, then what visitors read today. A record
 * that has entries is left alone, so it can run any number of times.
 */
export async function beginChronicle(payload: Payload): Promise<{ records: number; entries: number }> {
  const known = new Set((await payload.find({ collection: 'chronicle', ...quiet, select: { record: true } })).docs.map(({ record }) => record))
  let [records, entries] = [0, 0]
  const begin = async (record: string, title: string, versions: Version[], live: Doc | null) => {
    if (known.has(record)) return
    let last: { what: What; said: unknown } | null = null
    const past = versions.filter(({ version }) => version._status === 'published').sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
    // Published as private: at that moment visitors lost it.
    const steps: { doc: Doc | null; at: string }[] = past.map(({ version, updatedAt }) => ({ doc: record.startsWith('global:') || version.visibility === 'public' ? version : null, at: String(version.updatedAt ?? updatedAt) }))
    // Today counts, whatever the versions say.
    steps.push({ doc: live, at: String(live?.updatedAt ?? new Date().toISOString()) })
    let wrote = false
    for (const { doc, at } of steps) {
      const entry = nextEntry(last, doc)
      if (!entry) continue
      await payload.create({ collection: 'chronicle', data: { record, title, at, ...entry } as never, depth: 0, overrideAccess: true })
      last = entry
      entries += 1
      wrote = true
    }
    if (wrote) records += 1
  }

  for (const { slug, versions } of payload.config.collections) {
    if (!versions || !payload.collections[slug].config.flattenedFields.some((field) => 'name' in field && field.name === 'visibility')) continue
    const collection = slug as CollectionSlug
    const { docs } = await payload.find({ collection, ...quiet, draft: false })
    for (const doc of docs as unknown as Doc[]) {
      const found = await payload.findVersions({ collection, ...quiet, where: { parent: { equals: doc.id } } } as never)
      await begin(`${slug}:${doc.id}`, titleOf(doc), found.docs as unknown as Version[], doc._status === 'published' && doc.visibility === 'public' ? doc : null)
    }
  }
  for (const { slug, label, versions } of payload.config.globals) {
    if (!versions) continue
    const live = (await payload.findGlobal({ slug: slug as GlobalSlug, depth: 0, draft: false, overrideAccess: true })) as unknown as Doc
    const found = await payload.findGlobalVersions({ slug: slug as GlobalSlug, ...quiet })
    await begin(`global:${slug}`, typeof label === 'string' ? label : slug, found.docs as unknown as Version[], live?._status === 'published' ? live : null)
  }
  return { records, entries }
}
