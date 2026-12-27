import 'server-only'

import type { CollectionSlug, GlobalSlug, Payload, TypedUser, Where } from 'payload'

import type { What } from '@/content/chronicle'

import { type Change, changesBetween } from './changes'
import { type Doc, type Entry, keyed, loadNames, loadRecords, parentOf } from './content'
import { readNote, VISITED, writeNote } from './preferences'
import { nounOf } from './workspaces'

// What was public, day by day (ADR-0048), for the owner alone. Everything runs
// as the person who is signed in. Bringing something back makes a draft, and
// never changes who may see the record.

export type PastEntry = { id: number; record: string; title: string; noun: string; what: What; at: string; edit: string; changes: Change[]; /** Deleted since. */ gone: boolean; /** Not the newest: there is something to bring back. */ past: boolean; fresh: boolean }
export type PastPage = { entries: PastEntry[]; more: string | null; since: string | null; /** How many are new since then. */ fresh: number; total: number; title: string | null }
export type PastAnswer = { ok: boolean; says: string }

const PAGE = 60
/** Where the next page begins: a moment, and the entry it ended with. */
const EDGE = /^(\d{4}-\d\d-\d\dT[\d:.]+Z)~(\d{1,9})$/
const RECORD = /^(?:([a-z-]+):(\d{1,9})|global:([a-z-]+))$/
const as = (user: TypedUser) => ({ user, overrideAccess: false, depth: 0 }) as const
type Place = { global: GlobalSlug } | { collection: CollectionSlug; id: number }
const placeOf = (record: string): Place | null => {
  const [, collection, id, global] = RECORD.exec(record) ?? []
  return global ? { global: global as GlobalSlug } : collection ? { collection: collection as CollectionSlug, id: Number(id) } : null
}
const fieldsOf = (payload: Payload, record: string) => {
  const place = placeOf(record)
  if (!place) return []
  return 'global' in place ? (payload.globals.config.find(({ slug }) => slug === place.global)?.flattenedFields ?? []) : (payload.collections[place.collection]?.config.flattenedFields ?? [])
}

export async function readPast(payload: Payload, user: TypedUser, { record, before }: { record: string | null; before: string | null }): Promise<PastPage> {
  const { since, count } = await countFresh(payload, user)
  const edge = EDGE.exec(before ?? '')
  const where: Where = { and: [...(record && RECORD.test(record) ? [{ record: { equals: record } }] : []), ...(edge ? [{ or: [{ at: { less_than: edge[1] } }, { and: [{ at: { equals: edge[1] } }, { id: { less_than: Number(edge[2]) } }] }] }] : [])] }
  const { docs, totalDocs } = await payload.find({ collection: 'chronicle', ...as(user), where, sort: ['-at', '-id'], limit: PAGE })
  // What each of these records said before and after, to tell what changed.
  const all = docs.length === 0 ? [] : (await payload.find({ collection: 'chronicle', ...as(user), where: { record: { in: [...new Set(docs.map((doc) => doc.record))] } }, sort: ['at', 'id'], pagination: false })).docs
  const [names, records] = docs.length === 0 ? [undefined, new Map<string, Entry>()] : await Promise.all([loadNames(payload, user), loadRecords(payload, user).then(keyed)])
  const entries = docs.map((doc): PastEntry => {
    const own = all.filter((other) => other.record === doc.record)
    const at = own.findIndex(({ id }) => id === doc.id)
    const previous = [...own.slice(0, at)].reverse().find(({ said }) => said)
    const place = placeOf(doc.record)
    const now = records.get(doc.record)
    return {
      id: doc.id,
      record: doc.record,
      title: doc.title,
      noun: place && 'collection' in place ? [nounOf(place.collection as Parameters<typeof nounOf>[0]), now ? parentOf(now, records) : null].filter(Boolean).join(' of ') : 'page',
      what: doc.what,
      at: doc.at,
      edit: place ? ('global' in place ? `/admin/globals/${place.global}` : `/admin/collections/${place.collection}/${place.id}`) : '/admin',
      changes: doc.what === 'changed' && previous?.said && doc.said ? changesBetween(fieldsOf(payload, doc.record), previous.said as Doc, doc.said as Doc, names) : [],
      gone: place !== null && 'collection' in place && !now,
      past: doc.said !== null && doc.said !== undefined && at < own.length - 1,
      fresh: since !== null && doc.at > since,
    }
  })
  const last = docs.at(-1)
  return { entries, more: totalDocs > docs.length && last ? `${last.at}~${last.id}` : null, since, fresh: since ? count : 0, total: totalDocs, title: record ? (docs[0]?.title ?? null) : null }
}

/** How much visitors see that is new since he last looked at this page. */
export async function countFresh(payload: Payload, user: TypedUser): Promise<{ count: number; since: string | null }> {
  const visited = await readNote(payload, user, VISITED)
  const since = typeof (visited as Doc | null)?.at === 'string' ? String((visited as Doc).at) : null
  const { totalDocs } = await payload.count({ collection: 'chronicle', user, overrideAccess: false, ...(since ? { where: { at: { greater_than: since } } } : {}) })
  return { count: totalDocs, since }
}

/** The newest changes in short, for the overview. */
export async function readLately(payload: Payload, user: TypedUser): Promise<{ entries: { title: string; at: string }[]; count: number; since: string | null }> {
  const [{ docs }, fresh] = await Promise.all([payload.find({ collection: 'chronicle', ...as(user), sort: ['-at', '-id'], limit: 200, pagination: false, select: { title: true, at: true } }), countFresh(payload, user)])
  return { entries: docs.map(({ title, at }) => ({ title, at })), ...fresh }
}

const owner = async (payload: Payload, headers: Headers): Promise<TypedUser | null> => (await payload.auth({ headers })).user
const refuse = (says: string): PastAnswer => ({ ok: false, says })

/** He has read them: the next visit counts from now. */
export async function seenPast(payload: Payload, headers: Headers): Promise<PastAnswer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  await writeNote(payload, user, VISITED, { at: new Date().toISOString() })
  return { ok: true, says: 'From now on, only what comes after this is new.' }
}

/** What a record said then becomes its newest draft. Who may see it stays as it is today: the past makes nothing public. */
export async function bringBack(payload: Payload, headers: Headers, id: unknown): Promise<PastAnswer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  const entry = Number.isInteger(id) ? await payload.findByID({ collection: 'chronicle', id: id as number, disableErrors: true, ...as(user) }) : null
  const place = entry ? placeOf(entry.record) : null
  if (!entry?.said || !place) return refuse('There is nothing to bring back here. Load the page again.')
  const { visibility: _then, slug: _address, ...said } = entry.said as Doc
  void _then
  void _address
  try {
    if ('global' in place) await payload.updateGlobal({ slug: place.global, draft: true, data: { ...said, _status: 'draft' } as never, ...as(user) })
    else {
      const there = await payload.findByID({ collection: place.collection, id: place.id, draft: true, disableErrors: true, ...as(user) })
      if (!there) return refuse(`${entry.title} was deleted, so there is no record to put it in.`)
      await payload.update({ collection: place.collection, id: place.id, draft: true, data: { ...said, _status: 'draft' } as never, ...as(user) })
    }
  } catch (error) {
    payload.logger.error({ err: error, record: entry.record }, 'a past version could not be brought back')
    return refuse('It could not be brought back: something it pointed to was deleted since, or a field no longer takes what it said. Nothing has changed.')
  }
  return { ok: true, says: `${entry.title} is back as a draft, with its address and its visibility of today. Read it, then publish it.` }
}

/** One entry less in the past. The record itself and what visitors see stay as they are. */
export async function forget(payload: Payload, headers: Headers, id: unknown): Promise<PastAnswer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  if (!Number.isInteger(id)) return refuse('Load the page again.')
  try {
    await payload.delete({ collection: 'chronicle', id: id as number, ...as(user) })
  } catch {
    return refuse('It is no longer there.')
  }
  return { ok: true, says: 'Forgotten. Earlier versions of the record are still under its own Versions.' }
}
