import 'server-only'

import type { CollectionSlug, Payload, TypedUser } from 'payload'

import { plural } from '@/content/format'

import { type Change, changesBetween } from './changes'
import { type Doc, type Entry, keyed, loadContent, loadGlobals, loadRecords, type State } from './content'
import { type Has, type ManyChange, type Names, outcomeOf, readChange, readKeys, readViews, sameValue, type SavedView, sayChange } from './many'
import { readNote, VIEWS, writeNote } from './preferences'
import { loadReferences } from './site-health'
import { nounOf } from './workspaces'

// One change to many records (ADR-0044): looked at first, then written as
// drafts, and taken back with one press. Everything runs as the person who is
// signed in, with overrideAccess: false. Nothing in this file publishes a
// change: the only version that is ever published here is the one visitors
// already see, when taking back leaves no difference to it.

export type Refusal = { ok: false; says: string }
export type PlanRow = { key: string; title: string; noun: string; state: State; visible: boolean; before: string | null; after: string | null; skip: string | null; /** The version this was worked out from. */ stamp: string; /** What else shows this record. */ usedBy: string[] }
export type Plan = { ok: true; says: string; rows: PlanRow[] }
export type Written = { ok: true; operation: number | null; written: string[]; left: { title: string; why: string }[] }
/** What one record said before, and what was written. */
type Kept = { key: string; title: string; was: State; before: Doc; after: Doc }

const refuse = (says: string): Refusal => ({ ok: false, says })
const LOGIN = refuse('Log in first.')
const GONE = refuse('That is not something this page can change. Load it again.')
const KEEP = 30

const owner = async (payload: Payload, headers: Headers): Promise<TypedUser | null> => (await payload.auth({ headers })).user
const as = (user: TypedUser) => ({ user, overrideAccess: false, depth: 0 }) as const
const hasField = (payload: Payload): Has => (collection, field) => payload.collections[collection as CollectionSlug]?.config.flattenedFields.some((one) => 'name' in one && one.name === field) ?? false
const namesOf = (entries: readonly Entry[]): Names => {
  const byKey = keyed(entries)
  return (collection, id) => byKey.get(`${collection}:${id}`)?.title ?? 'a record that is gone'
}

/** What a change would do, record by record. Nothing is written. */
export async function planMany(payload: Payload, headers: Headers, rawKeys: unknown, rawChange: unknown): Promise<Plan | Refusal> {
  const user = await owner(payload, headers)
  if (!user) return LOGIN
  const [keys, change] = [readKeys(rawKeys), readChange(rawChange)]
  if (!keys || !change) return GONE
  const [entries, globals, references] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user), loadReferences(payload, user)])
  const byKey = keyed(entries)
  const names = namesOf(entries)
  const users = new Map<string, string[]>()
  for (const [from, own] of references) for (const { to, id } of own) users.set(`${to}:${id}`, [...(users.get(`${to}:${id}`) ?? []), from])
  const titleOf = (key: string) => byKey.get(key)?.title ?? globals.find(({ global }) => `global:${global}` === key)?.title ?? key
  let index = 0
  const rows = keys.flatMap(({ key }): PlanRow[] => {
    const entry = byKey.get(key)
    if (!entry) return []
    const outcome = outcomeOf(entry, change, names, hasField(payload), index)
    index += 1
    const by = [...new Set(users.get(key) ?? [])].filter((from) => from !== key && (from.startsWith('global:') || byKey.get(from)?.visible))
    return [{ key, title: entry.title, noun: nounOf(entry.collection), state: entry.state, visible: entry.visible, stamp: entry.updatedAt, usedBy: by.map(titleOf), ...('skip' in outcome ? { before: null, after: null, skip: outcome.skip } : { before: outcome.before, after: outcome.after, skip: null }) }]
  })
  return { ok: true, says: sayChange(change, names), rows }
}

async function journal(payload: Payload, user: TypedUser, operation: unknown, says: string, records: Kept[]): Promise<number> {
  if (Number.isInteger(operation)) {
    const kept = await payload.findByID({ collection: 'operations', id: operation as number, ...as(user) })
    await payload.update({ collection: 'operations', id: kept.id, data: { records: [...(kept.records as Kept[]), ...records] as never }, ...as(user) })
    return kept.id
  }
  const { id } = await payload.create({ collection: 'operations', data: { says, records: records as never }, ...as(user) })
  // Old ones go: what they changed is long part of the record, and its versions stay.
  const old = (await payload.find({ collection: 'operations', ...as(user), limit: 100, pagination: false, sort: '-createdAt', select: { says: true } })).docs.slice(KEEP)
  for (const doc of old) await payload.delete({ collection: 'operations', id: doc.id, ...as(user) })
  return id
}

/**
 * Writes the change as drafts. Large selections arrive in parts: the first
 * answer names the operation, and the next parts join it, so that all of it
 * is taken back together.
 */
export async function applyMany(payload: Payload, headers: Headers, rawRows: unknown, rawChange: unknown, operation: unknown = null): Promise<Written | Refusal> {
  const user = await owner(payload, headers)
  if (!user) return LOGIN
  const rows = Array.isArray(rawRows) ? (rawRows as { key?: unknown; stamp?: unknown; index?: unknown }[]) : []
  const [keys, change] = [readKeys(rows.map((row) => row?.key), 100), readChange(rawChange)]
  if (!keys || !change) return GONE
  const names = namesOf(await loadRecords(payload, user))
  const has = hasField(payload)
  const [kept, left]: [Kept[], Written['left']] = [[], []]
  for (const { key, collection, id } of keys) {
    const row = rows.find((one) => one.key === key)
    try {
      const latest = (await payload.findByID({ collection, id, draft: true, ...as(user) })) as unknown as Doc
      const title = names(collection, id)
      // Somebody saved it since he looked: what he agreed to is not what is there.
      if (latest.updatedAt !== row?.stamp) {
        left.push({ title, why: 'It was changed since you looked.' })
        continue
      }
      const outcome = outcomeOf({ collection, latest }, change, names, has, Number.isInteger(row?.index) ? Number(row?.index) : 0)
      if ('skip' in outcome) {
        left.push({ title, why: outcome.skip })
        continue
      }
      const was: State = latest._status === 'published' ? 'published' : (await payload.count({ collection, where: { and: [{ id: { equals: id } }, { _status: { equals: 'published' } }] }, user, overrideAccess: false })).totalDocs > 0 ? 'changed' : 'draft'
      await payload.update({ collection, id, draft: true, data: { ...outcome.data, _status: 'draft' } as never, ...as(user) })
      kept.push({ key, title, was, before: Object.fromEntries(Object.keys(outcome.data).map((name) => [name, latest[name] ?? null])), after: outcome.data })
    } catch (error) {
      left.push({ title: names(collection, id), why: error instanceof Error ? error.message : 'It could not be saved.' })
    }
  }
  const saved = kept.length > 0 ? await journal(payload, user, operation, sayChange(change, names), kept) : Number.isInteger(operation) ? (operation as number) : null
  return { ok: true, operation: saved, written: kept.map(({ title }) => title), left }
}

/**
 * Takes an operation back. A field that says something else by now is left
 * alone: that was changed later, on purpose. A record that had no draft
 * before has none afterwards.
 */
export async function takeBack(payload: Payload, headers: Headers, operation: unknown): Promise<Written | Refusal> {
  const user = await owner(payload, headers)
  if (!user) return LOGIN
  if (!Number.isInteger(operation)) return GONE
  const saved = await payload.findByID({ collection: 'operations', id: operation as number, disableErrors: true, ...as(user) })
  if (!saved) return GONE
  if (saved.undoneAt) return refuse('This was taken back already.')
  const [written, left]: [string[], Written['left']] = [[], []]
  for (const { key, title, was, before, after } of saved.records as unknown as Kept[]) {
    const place = readKeys([key])?.[0]
    if (!place) continue
    const { collection, id } = place
    try {
      const latest = (await payload.findByID({ collection, id, draft: true, disableErrors: true, ...as(user) })) as unknown as Doc | null
      if (!latest) {
        left.push({ title, why: 'It is no longer there.' })
        continue
      }
      const own = Object.keys(before).filter((name) => sameValue(latest[name], after[name]))
      if (own.length === 0) {
        left.push({ title, why: 'It was changed again since, so it stays as it is.' })
        continue
      }
      const data = Object.fromEntries(own.map((name) => [name, before[name]]))
      const live = was === 'published' ? ((await payload.findByID({ collection, id, draft: false, disableErrors: true, ...as(user) })) as unknown as Doc | null) : null
      const clean = live?._status === 'published' && changesBetween(payload.collections[collection].config.flattenedFields, live, { ...latest, ...data }).length === 0
      // Exactly what visitors see already: then nothing is left to publish.
      await payload.update({ collection, id, draft: !clean, data: { ...data, _status: clean ? 'published' : 'draft' } as never, ...as(user) })
      written.push(title)
    } catch (error) {
      left.push({ title, why: error instanceof Error ? error.message : 'It could not be saved.' })
    }
  }
  await payload.update({ collection: 'operations', id: saved.id, data: { undoneAt: new Date().toISOString() }, ...as(user) })
  return { ok: true, operation: saved.id, written, left }
}

export type OperationRow = { id: number; says: string; at: string; undoneAt: string | null; records: { key: string; title: string }[] }
export async function listOperations(payload: Payload, user: TypedUser): Promise<OperationRow[]> {
  const { docs } = await payload.find({ collection: 'operations', ...as(user), limit: KEEP, pagination: false, sort: '-createdAt' })
  return docs.map((doc) => ({ id: doc.id, says: doc.says, at: doc.createdAt, undoneAt: doc.undoneAt ?? null, records: (doc.records as unknown as Kept[]).map(({ key, title }) => ({ key, title })) }))
}

/** What he can choose from: skills, programmes and organisations by name. */
export type Choices = { skills: { value: number; label: string }[]; credentials: { value: number; label: string }[]; organizations: { value: number; label: string }[] }
export async function choicesFor(payload: Payload, headers: Headers): Promise<Choices | null> {
  const user = await owner(payload, headers)
  if (!user) return null
  const entries = await loadRecords(payload, user)
  const of = (collection: Entry['collection'], test: (entry: Entry) => boolean = () => true) => entries.filter((entry) => entry.collection === collection && test(entry)).map(({ id, title }) => ({ value: id, label: title })).sort((a, b) => a.label.localeCompare(b.label))
  return { skills: of('skills'), credentials: of('credentials', ({ latest }) => latest.kind === 'program'), organizations: of('organizations') }
}

/** Two records of one kind, field by field, in their latest versions. */
export async function compareTwo(payload: Payload, headers: Headers, rawKeys: unknown): Promise<{ ok: true; titles: [string, string]; changes: Change[] } | Refusal> {
  const user = await owner(payload, headers)
  if (!user) return LOGIN
  const keys = readKeys(rawKeys, 2)
  if (!keys || keys.length !== 2 || keys[0].collection !== keys[1].collection) return refuse('Choose two records of the same kind.')
  const [a, b] = (await Promise.all(keys.map(({ collection, id }) => payload.findByID({ collection, id, draft: true, disableErrors: true, ...as(user) })))) as unknown as (Doc | null)[]
  if (!a || !b) return GONE
  const names = namesOf(await loadRecords(payload, user))
  const { collection } = keys[0]
  return { ok: true, titles: [names(collection, keys[0].id), names(collection, keys[1].id)], changes: changesBetween(payload.collections[collection].config.flattenedFields, a, b).filter(({ field }) => field !== 'slug') }
}

export const listViews = async (payload: Payload, user: TypedUser): Promise<SavedView[]> => readViews(await readNote(payload, user, VIEWS))

/** Keeps a list under a name, or takes one away. */
export async function saveViews(payload: Payload, headers: Headers, change: (views: SavedView[]) => SavedView[]): Promise<{ ok: true; views: SavedView[] } | Refusal> {
  const user = await owner(payload, headers)
  if (!user) return LOGIN
  const views = readViews({ views: change(await listViews(payload, user)) }).slice(0, 40)
  await writeNote(payload, user, VIEWS, { views })
  return { ok: true, views }
}
export const countWritten = ({ written, left }: Pick<Written, 'written' | 'left'>): string => `${plural(written.length, 'record')}${left.length > 0 ? `, ${left.length} left alone` : ''}`
