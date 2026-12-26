import 'server-only'

import { existsSync } from 'node:fs'
import path from 'node:path'

import type { Payload, TypedUser } from 'payload'
import { cache } from 'react'

import { plural } from '@/content/format'
import { FILES_STATIC_DIR } from '@/content/materials'
import { MEDIA_STATIC_DIR } from '@/content/media'
import { NAV_ENTRIES } from '@/content/navigation'
import { recordPage } from '@/content/preview'
import { leftIn } from '@/hooks/guide-words'

import { type Asset, type Entry, loadAssets, loadContent, loadGlobals, refId, waits } from './content'
import { type Finding, findProblems } from './health'
import { readOutside } from './outside'
import { readPreference, SET_ASIDE } from './preferences'
import { type Reference, referencesOf } from './relations'

/** Every published reference, by what makes it. Shared by the checks and the library's "used by". */
export const loadReferences = cache(async (payload: Payload, user: TypedUser): Promise<Map<string, Reference[]>> => {
  const [entries, globals] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user)])
  return new Map([
    ...entries.map((entry) => [`${entry.collection}:${entry.id}`, referencesOf(payload.collections[entry.collection].config.fields, entry.live ?? entry.latest)] as const),
    ...globals.map(({ global, live, latest }) => [`global:${global}`, referencesOf(payload.globals.config.find(({ slug }) => slug === global)?.fields ?? [], live ?? latest)] as const),
  ])
})

/** The name comes from the database: only its last part is used. */
const fileIsThere = ({ collection, filename }: Asset): boolean => filename !== null && existsSync(path.resolve(collection === 'media' ? MEDIA_STATIC_DIR : FILES_STATIC_DIR, path.basename(filename)))

export type Health = { all: Finding[]; findings: Finding[]; setAside: Finding[]; records: number }

const pagesOf = (entries: readonly Entry[]): Set<string> => {
  const projects = new Map(entries.filter(({ collection }) => collection === 'projects').map((entry) => [entry.id, entry]))
  const pages = new Set<string>(['/', '/contact', '/search', '/projects', ...NAV_ENTRIES.map(({ href }) => href)])
  for (const entry of entries) {
    if (!entry.visible || !entry.live) continue
    const above = entry.collection === 'materials' ? { project: projects.get(Number(entry.live.project))?.live } : entry.collection === 'rooms' ? { project: entry.above } : entry.collection === 'pages' ? { parent: entry.above } : {}
    const doc = { ...entry.live, ...above }
    const page = recordPage(entry.collection, doc)
    if (page) pages.add(page)
  }
  return pages
}

/**
 * What publishing would bring that is not there now (ADR-0040): the same
 * checks, over the site as it would be with everything that waits published.
 * By what waits: "projects:4", "global:home".
 */
export const readChecks = cache(async (payload: Payload, user: TypedUser): Promise<Map<string, string[]>> => {
  const [entries, globals, assets, references, { all }] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user), loadAssets(payload, user), loadReferences(payload, user), readHealth(payload, user)])
  // Copies: what was read is shared with the rest of the page.
  const later = entries.map((entry): Entry => ({ ...entry, ...(waits(entry) ? { state: 'published' as const, live: entry.latest, visible: entry.latest.visibility === 'public' } : {}) }))
  const open = new Map(later.filter(({ visible, collection }) => visible && (collection === 'projects' || collection === 'pages')).map((entry) => [`${entry.collection}:${entry.id}`, entry.live]))
  for (const entry of later) {
    const above = entry.collection === 'rooms' ? `projects:${refId(entry.live?.project)}` : entry.collection === 'pages' && refId(entry.live?.parent) !== null ? `pages:${refId(entry.live?.parent)}` : null
    if (above === null) continue
    entry.above = open.get(above) ?? null
    entry.visible = entry.live?.visibility === 'public' && entry.above !== null
  }
  const laterGlobals = globals.map((entry) => (entry.state === 'published' ? entry : { ...entry, live: entry.latest }))
  const after = new Map(references)
  for (const entry of entries) if (waits(entry)) after.set(`${entry.collection}:${entry.id}`, referencesOf(payload.collections[entry.collection].config.fields, entry.latest))
  for (const { global, state, latest } of globals) if (state !== 'published') after.set(`global:${global}`, referencesOf(payload.globals.config.find(({ slug }) => slug === global)?.fields ?? [], latest))

  const known = new Set(all.map(({ id }) => id))
  const found = new Map<string, string[]>()
  const add = (key: string, says: string) => found.set(key, [...(found.get(key) ?? []), says])
  for (const { id, level, says } of findProblems({ entries: later, globals: laterGlobals, assets, references: after, onDisk: fileIsThere, pages: pagesOf(later) })) {
    if (level !== 'idea' && !known.has(id)) add(id.split(':').slice(1, 3).join(':'), `It ${says}`)
  }
  const words = (key: string, doc: unknown) => {
    const left = leftIn(doc).length
    if (left > 0) add(key, `It still holds ${plural(left, 'question')} of a template. It cannot be published before you have answered ${left === 1 ? 'it' : 'them'}.`)
  }
  for (const entry of entries) if (entry.state !== 'published') words(`${entry.collection}:${entry.id}`, entry.latest)
  for (const { global, state, latest } of globals) if (state !== 'published') words(`global:${global}`, latest)
  return found
})

export const readHealth = cache(async (payload: Payload, user: TypedUser): Promise<Health> => {
  const [entries, globals, assets, references, aside, outside] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user), loadAssets(payload, user), loadReferences(payload, user), readPreference(payload, user, SET_ASIDE), readOutside(payload, user)])
  const all = findProblems({ entries, globals, assets, references, onDisk: fileIsThere, pages: pagesOf(entries), gone: new Set(outside?.gone) })
  const hidden = new Set(aside)
  return { all, findings: all.filter(({ id }) => !hidden.has(id)), setAside: all.filter(({ id }) => hidden.has(id)), records: entries.length + globals.length + assets.length }
})
