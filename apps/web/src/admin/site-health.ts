import 'server-only'

import { existsSync } from 'node:fs'
import path from 'node:path'

import type { Payload, TypedUser } from 'payload'
import { cache } from 'react'

import { FILES_STATIC_DIR } from '@/content/materials'
import { MEDIA_STATIC_DIR } from '@/content/media'
import { NAV_ENTRIES } from '@/content/navigation'
import { recordPage } from '@/content/preview'

import { type Asset, loadAssets, loadContent, loadGlobals } from './content'
import { type Finding, findProblems } from './health'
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

export type Health = { findings: Finding[]; setAside: Finding[]; records: number }

export const readHealth = cache(async (payload: Payload, user: TypedUser): Promise<Health> => {
  const [entries, globals, assets, references, aside] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user), loadAssets(payload, user), loadReferences(payload, user), readPreference(payload, user, SET_ASIDE)])
  const projects = new Map(entries.filter(({ collection }) => collection === 'projects').map((entry) => [entry.id, entry]))
  const pages = new Set<string>(['/', '/contact', '/search', '/projects', ...NAV_ENTRIES.map(({ href }) => href)])
  for (const entry of entries) {
    if (!entry.visible || !entry.live) continue
    const above = entry.collection === 'materials' ? { project: projects.get(Number(entry.live.project))?.live } : entry.collection === 'rooms' ? { project: entry.above } : entry.collection === 'pages' ? { parent: entry.above } : {}
    const doc = { ...entry.live, ...above }
    const page = recordPage(entry.collection, doc)
    if (page) pages.add(page)
  }
  const all = findProblems({ entries, globals, assets, references, onDisk: fileIsThere, pages })
  const hidden = new Set(aside)
  return { findings: all.filter(({ id }) => !hidden.has(id)), setAside: all.filter(({ id }) => hidden.has(id)), records: entries.length + globals.length + assets.length }
})
