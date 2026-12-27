import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionSlug, GlobalAfterChangeHook, GlobalSlug, PayloadRequest } from 'payload'

import { nextEntry, type What } from '@/content/chronicle'

// Writes down what visitors could read (ADR-0048). Twenty versions of a record
// are kept, and most of them are drafts: after a busy week the one that was on
// the site last month is gone. An entry here is written in the same transaction
// as the change, so the two cannot disagree.

type Doc = Record<string, unknown>

async function write(req: PayloadRequest, record: string, title: string, live: Doc | null, at = new Date()): Promise<void> {
  const { docs } = await req.payload.find({ collection: 'chronicle', where: { record: { equals: record } }, sort: ['-at', '-id'], limit: 1, pagination: false, depth: 0, overrideAccess: true, req })
  const last = docs[0] ? { what: docs[0].what as What, said: docs[0].said } : null
  const entry = nextEntry(last, live)
  if (entry) await req.payload.create({ collection: 'chronicle', data: { record, title, at: at.toISOString(), ...entry } as never, depth: 0, overrideAccess: true, req })
}

const titleOf = (doc: Doc): string => [doc.title, doc.name, doc.role].find((value): value is string => typeof value === 'string' && value !== '') ?? 'Untitled'

/** A draft of a record that visitors do not read changes nothing for them. */
const concerns = (doc: Doc, before: Doc | null | undefined): boolean => doc._status === 'published' || before?._status === 'published'

export const chronicleChange =
  (collection: CollectionSlug): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    if (!concerns(doc, previousDoc)) return doc
    // Read again: what is public is the published version, with its references as ids.
    const { docs } = await req.payload.find({ collection, where: { and: [{ id: { equals: doc.id } }, { _status: { equals: 'published' } }] }, draft: false, limit: 1, pagination: false, depth: 0, overrideAccess: true, req })
    const live = (docs[0] ?? null) as unknown as Doc | null
    await write(req, `${collection}:${doc.id}`, titleOf(live ?? doc), live?.visibility === 'public' ? live : null)
    return doc
  }

export const chronicleDelete =
  (collection: CollectionSlug): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    await write(req, `${collection}:${doc.id}`, titleOf(doc), null)
    return doc
  }

export const chronicleGlobal: GlobalAfterChangeHook = async ({ doc, previousDoc, global, req }) => {
  if (!concerns(doc, previousDoc)) return doc
  const live = (await req.payload.findGlobal({ slug: global.slug as GlobalSlug, draft: false, depth: 0, overrideAccess: true, req })) as unknown as Doc
  await write(req, `global:${global.slug}`, typeof global.label === 'string' ? global.label : global.slug, live?._status === 'published' ? live : null)
  return doc
}
