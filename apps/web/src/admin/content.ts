import 'server-only'

import type { Payload, SelectType, TypedUser } from 'payload'
import { cache } from 'react'

import { sitePath, type SiteCollection } from '@/admin/site-path'
import { PREVIEW_COLLECTIONS, type PreviewCollection, type PreviewGlobal } from '@/content/preview'

import { placeOf } from './workspaces'

// Everything the Control Room's own pages know about the content (ADR-0025).
// Every read runs as the logged-in user with overrideAccess: false.

export type Doc = Record<string, unknown>

/**
 * published: what visitors get is the latest version.
 * changed: published, and a newer draft is waiting.
 * draft: never published, or taken back.
 */
export type State = 'published' | 'changed' | 'draft'

export type Entry = {
  collection: PreviewCollection
  id: number
  title: string
  state: State
  /** Whether visitors can read it now: published, public, and so is what it belongs to. */
  visible: boolean
  /** A draft or a change of something he keeps private, before and after: it waits for nobody. */
  kept: boolean
  updatedAt: string
  latest: Doc
  /** The published version. The same object as `latest` when nothing waits. */
  live: Doc | null
  /** What its address begins with: the published project of a room, the published page above a page. */
  above: Doc | null
}

export type GlobalEntry = { global: PreviewGlobal; title: string; state: State; updatedAt: string | null; latest: Doc; live: Doc | null }

export const GLOBALS = ['home', 'wings', 'navigation', 'words', 'site-settings', 'profile', 'about', 'contact', 'profiles'] as const satisfies readonly PreviewGlobal[]

const TITLE_FIELD: Partial<Record<PreviewCollection, string>> = { experience: 'role', organizations: 'name', skills: 'name' }

/** What a list needs: no texts, no blocks. */
const LIGHT: Record<string, true> = { title: true, role: true, name: true, slug: true, visibility: true, updatedAt: true, exhibit: true, project: true, parent: true, organization: true, institution: true, issuer: true, kind: true, offerDownload: true, order: true, place: true, gallery: true, number: true }

export const words = (value: unknown): string | null => (typeof value === 'string' && value.trim() !== '' ? value.trim() : null)
export const refId = (value: unknown): number | null => (typeof value === 'number' ? value : typeof value === 'object' && value !== null && typeof (value as Doc).id === 'number' ? ((value as Doc).id as number) : null)

async function readCollection(payload: Payload, user: TypedUser, collection: PreviewCollection, light: boolean): Promise<Entry[]> {
  const fields = payload.collections[collection].config.flattenedFields.map((field) => ('name' in field ? field.name : ''))
  const select = light ? (Object.fromEntries(Object.entries({ ...LIGHT, _status: true }).filter(([name]) => fields.includes(name) || name === 'updatedAt' || name === '_status')) as SelectType) : undefined
  const base = { collection, user, overrideAccess: false, depth: 0, pagination: false, ...(select ? { select } : {}) } as const
  const { docs } = await payload.find({ ...base, draft: true, sort: '-updatedAt' })
  const waiting = docs.filter((doc) => (doc as unknown as Doc)._status === 'draft').map((doc) => doc.id)
  const published = waiting.length === 0 ? [] : (await payload.find({ ...base, draft: false, where: { and: [{ id: { in: waiting } }, { _status: { equals: 'published' } }] } })).docs
  const liveOf = new Map(published.map((doc) => [doc.id, doc as unknown as Doc]))
  return docs.map((doc) => {
    const latest = doc as unknown as Doc
    const live = latest._status === 'published' ? latest : (liveOf.get(doc.id) ?? null)
    return {
      collection,
      id: doc.id as number,
      title: words(latest[TITLE_FIELD[collection] ?? 'title']) ?? `Untitled (${doc.id})`,
      state: latest._status === 'published' ? 'published' : live ? 'changed' : 'draft',
      visible: live?.visibility === 'public',
      kept: latest._status !== 'published' && latest.visibility !== 'public' && live?.visibility !== 'public',
      updatedAt: words(latest.updatedAt) ?? '',
      latest,
      live,
      above: null,
    }
  })
}

async function readAll(payload: Payload, user: TypedUser, light: boolean): Promise<Entry[]> {
  const entries = (await Promise.all(PREVIEW_COLLECTIONS.map((collection) => readCollection(payload, user, collection, light)))).flat()
  // A page inside a private project, or below a private page, is private, whatever its own switch says.
  const open = new Map(entries.filter((entry) => (entry.collection === 'projects' || entry.collection === 'pages') && entry.visible).map((entry) => [`${entry.collection}:${entry.id}`, entry.live]))
  for (const entry of entries) {
    const above = entry.collection === 'rooms' ? `projects:${refId(entry.live?.project)}` : entry.collection === 'pages' && refId(entry.live?.parent) !== null ? `pages:${refId(entry.live?.parent)}` : null
    if (above === null) continue
    entry.above = open.get(above) ?? null
    if (!entry.above) entry.visible = false
  }
  return entries
}

/** All records with only what a list shows. Once per request. */
export const loadRecords = cache((payload: Payload, user: TypedUser) => readAll(payload, user, true))
/** All records in full, for the checks and the comparison. Once per request. */
export const loadContent = cache((payload: Payload, user: TypedUser) => readAll(payload, user, false))

export const loadGlobals = cache(async (payload: Payload, user: TypedUser): Promise<GlobalEntry[]> =>
  Promise.all(
    GLOBALS.map(async (global) => {
      const base = { slug: global, user, overrideAccess: false, depth: 0 } as const
      const [latest, stored] = (await Promise.all([payload.findGlobal({ ...base, draft: true }), payload.findGlobal({ ...base, draft: false })])) as unknown as [Doc, Doc]
      const live = stored?._status === 'published' ? stored : null
      const saved = words(latest?.updatedAt)
      return { global, title: placeOf(global).label, state: !saved || latest._status === 'published' ? 'published' : live ? 'changed' : 'draft', updatedAt: saved, latest, live }
    }),
  ),
)

export type Asset = { id: number; collection: 'media' | 'files'; title: string; filename: string | null; type: string | null; bytes: number | null; updatedAt: string; visible: boolean | null; preview: string | null; doc: Doc }

export const loadAssets = cache(async (payload: Payload, user: TypedUser): Promise<Asset[]> => {
  const base = { user, overrideAccess: false, depth: 0, pagination: false, sort: '-updatedAt' } as const
  const [media, files] = await Promise.all([payload.find({ ...base, collection: 'media' }), payload.find({ ...base, collection: 'files' })])
  const toAsset = (collection: 'media' | 'files') => (item: unknown) => {
    const doc = item as Doc
    const sizes = (doc.sizes ?? {}) as Record<string, { url?: unknown } | undefined>
    return {
      id: doc.id as number,
      collection,
      title: (collection === 'media' ? words(doc.alt) : null) ?? words(doc.filename) ?? `Untitled (${doc.id})`,
      filename: words(doc.filename),
      type: words(doc.mimeType),
      bytes: typeof doc.filesize === 'number' ? doc.filesize : null,
      updatedAt: words(doc.updatedAt) ?? '',
      visible: collection === 'media' ? doc.visibility === 'public' : null,
      preview: collection === 'media' ? (words(Object.values(sizes)[0]?.url) ?? words(doc.url)) : null,
      doc,
    }
  }
  return [...media.docs.map(toAsset('media')), ...files.docs.map(toAsset('files'))]
})

/** The title of any record, picture or file, by where it is kept. */
export const loadNames = cache(async (payload: Payload, user: TypedUser): Promise<(collection: string, id: number) => string> => {
  const [entries, assets] = await Promise.all([loadRecords(payload, user), loadAssets(payload, user)])
  const titles = new Map([...entries, ...assets].map(({ collection, id, title }) => [`${collection}:${id}`, title]))
  return (collection, id) => titles.get(`${collection}:${id}`) ?? 'a record that is gone'
})

export const loadUnread = cache(async (payload: Payload, user: TypedUser) => {
  const { docs, totalDocs } = await payload.find({
    collection: 'inquiries',
    user,
    overrideAccess: false,
    depth: 0,
    limit: 5,
    sort: '-createdAt',
    where: { or: [{ handled: { equals: false } }, { handled: { exists: false } }] },
  })
  return { count: totalDocs, latest: docs.map((doc) => ({ id: doc.id, name: doc.name, createdAt: doc.createdAt, type: doc.inquiryType })) }
})

const WITH_PAGE: ReadonlySet<string> = new Set<SiteCollection>(['projects', 'notes', 'education', 'experience', 'credentials', 'rooms', 'pages', 'tours', 'publications'])

/** The public address of a record that visitors can read, or null. */
export function publicPath(entry: Entry): string | null {
  if (!entry.visible || !entry.live || !WITH_PAGE.has(entry.collection)) return null
  const above = entry.collection === 'rooms' ? { project: entry.above } : entry.collection === 'pages' ? { parent: entry.above } : {}
  return sitePath(entry.collection as SiteCollection, { ...entry.live, ...above })
}

/** What a record belongs to, by name: the project of a page, the employer of a role. */
export function parentOf(entry: Entry, byKey: ReadonlyMap<string, Entry>): string | null {
  const { latest } = entry
  if (entry.collection === 'pages') return byKey.get(`pages:${refId(latest.parent)}`)?.title ?? null
  const found = (['project:projects', 'parent:credentials', 'organization:organizations', 'institution:organizations', 'issuer:organizations'] as const)
    .map((rule) => rule.split(':'))
    .map(([field, collection]) => byKey.get(`${collection}:${refId(latest[field])}`))
    .find((other) => other !== undefined)
  return found?.title ?? null
}
export const keyed = (entries: readonly Entry[]): Map<string, Entry> => new Map(entries.map((entry) => [`${entry.collection}:${entry.id}`, entry]))

/** What the overview and the badges count: a change that a visitor would notice once it is published. */
export const waits = (entry: Pick<Entry, 'state' | 'kept'>): boolean => entry.state !== 'published' && !entry.kept

/** The owner's clock. */
export const ZONE = 'Africa/Kigali'
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: ZONE })
export const formatMoment = (value: string | null | undefined): string => (value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: ZONE }).format(new Date(value)) : '')

/** "4 minutes ago", "yesterday", then a date. */
export function ago(value: string | null | undefined, now = Date.now()): string {
  if (!value) return ''
  const minutes = Math.round((now - new Date(value).getTime()) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : days < 7 ? `${days} days ago` : DAY.format(new Date(value))
}
