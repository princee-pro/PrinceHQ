import 'server-only'

import type { Payload, TypedUser } from 'payload'

import { cardHref, pagesOf } from '@/content/share'
import { isPreviewCollection, isPreviewGlobal, type PreviewGlobal } from '@/content/preview'

import { type Entry, keyed, loadAssets, loadContent, loadGlobals, publicPath, refId } from './content'
import type { Level } from './health'
import { loadReferences, readHealth } from './site-health'
import { SKILL_FIELD, type SkillHint, skillHints, type Twin, twins } from './suggest'
import { nounOf } from './workspaces'

// What the edit view says about the record it holds (ADR-0026): where it
// stands, what belongs to it, what uses it, what it misses.

export type AboutLink = { title: string; type: string; href: string; state: Entry['state'] | null; visible: boolean }
export type AboutRecord = {
  /** Where it stands for a visitor, in a sentence. */
  stands: string
  tone: 'live' | 'waits' | 'private'
  /** Its card under Publishing, while a change waits. */
  review: string | null
  parts: AboutLink[]
  usedBy: AboutLink[]
  findings: { id: string; level: Level; says: string }[]
  /** Skills its own words name, and the field they would go in (ADR-0029). */
  hints: { field: string; skills: SkillHint[] } | null
  /** Records that may be this one a second time. */
  twins: Twin[]
  /** The picture a link to its page shows where it is shared (ADR-0032). */
  card: string | null
  /** What visitors read before today (ADR-0048), once there is something. */
  past: string | null
}

const pastOf = async (payload: Payload, user: TypedUser, record: string): Promise<string | null> => {
  const { totalDocs } = await payload.count({ collection: 'chronicle', user, overrideAccess: false, where: { record: { equals: record } } })
  return totalDocs > 1 ? `/admin/history?record=${encodeURIComponent(record)}` : null
}
const globalLink = (title: string, global: string): AboutLink => ({ title, type: 'page', href: `/admin/globals/${global}`, state: null, visible: true })
const entryLink = (entry: Entry): AboutLink => ({ title: entry.title, type: nounOf(entry.collection), href: `/admin/collections/${entry.collection}/${entry.id}`, state: entry.state, visible: entry.visible })

function standing(entry: Entry, page: string | null): Pick<AboutRecord, 'stands' | 'tone'> {
  const { state, visible, live } = entry
  if (state === 'draft') return entry.latest.visibility === 'public' ? { stands: 'A draft. Visitors see it once you publish it.', tone: 'waits' } : { stands: 'A private draft. Only you can see it.', tone: 'private' }
  if (!visible) {
    if (live?.visibility === 'public') return { stands: 'Public, but its project is private: visitors cannot open it.', tone: 'private' }
    return entry.latest.visibility === 'public' ? { stands: 'Private now. Your draft makes it public.', tone: 'waits' } : { stands: 'Private. Only you can see it.', tone: 'private' }
  }
  if (state === 'changed') return entry.latest.visibility === 'public' ? { stands: 'On the site, without your last changes.', tone: 'waits' } : { stands: 'On the site. Your draft takes it off.', tone: 'waits' }
  return { stands: page ? 'On the site, exactly as you see it here.' : 'On the site, inside other pages.', tone: 'live' }
}

export async function readAboutRecord(payload: Payload, user: TypedUser, where: { collection: string | null; id: number; global: string | null }): Promise<AboutRecord | null> {
  if (isPreviewGlobal(where.global)) return aboutGlobal(payload, user, where.global)
  const { collection, id } = where
  if (!collection || !Number.isInteger(id) || id <= 0) return null
  const [entries, globals, references, health] = await Promise.all([loadContent(payload, user), loadGlobals(payload, user), loadReferences(payload, user), readHealth(payload, user)])
  const byKey = keyed(entries)
  const key = `${collection}:${id}`

  const usedBy: AboutLink[] = []
  for (const [from, own] of references) {
    if (from === key || !own.some((reference) => reference.to === collection && reference.id === id)) continue
    const entry = byKey.get(from)
    const global = globals.find((option) => `global:${option.global}` === from)
    if (entry && !isPart(entry, collection, id)) usedBy.push(entryLink(entry))
    else if (global) usedBy.push(globalLink(global.title, global.global))
  }
  const findings = health.findings.filter((finding) => finding.href === `/admin/collections/${collection}/${id}`).map(({ id: finding, level, says }) => ({ id: finding, level, says }))

  if (collection === 'media' || collection === 'files') {
    const asset = (await loadAssets(payload, user)).find((option) => option.collection === collection && option.id === id)
    if (!asset) return null
    const stands = collection === 'files' ? 'Private. A visitor gets it only through a download you switched on.' : asset.visible ? 'Public: a page may show it, and its address can be opened.' : 'Private: no page can show it.'
    return { stands, tone: asset.visible ? 'live' : 'private', review: null, parts: [], usedBy, findings, hints: null, twins: [], card: null, past: null }
  }
  if (!isPreviewCollection(collection)) return null
  const entry = byKey.get(key)
  if (!entry) return null
  const parts = entries.filter((option) => isPart(option, collection, id)).sort((a, b) => Number(a.latest.order ?? 9999) - Number(b.latest.order ?? 9999)).map(entryLink)
  const field = SKILL_FIELD[collection]
  // The pages of a project speak for it.
  const pages = collection === 'projects' ? entries.filter((option) => option.collection === 'rooms' && refId(option.latest.project) === id).map((option) => option.latest) : []
  const skills = field ? skillHints(entry.latest, entries.filter((option) => option.collection === 'skills'), pages) : []
  const page = publicPath(entry)
  return {
    ...standing(entry, page),
    review: entry.state === 'published' ? null : `/admin/publishing#${key}`,
    parts,
    usedBy,
    // Said below with a button, so not a second time as a finding.
    findings: skills.length > 0 ? findings.filter((finding) => !finding.id.startsWith('connect')) : findings,
    hints: field && skills.length > 0 ? { field, skills } : null,
    twins: twins(entry, entries),
    card: page && pagesOf([{ url: page }]).length > 0 ? cardHref(page) : null,
    past: await pastOf(payload, user, key),
  }
}

/** Pages and downloads belong to a project, courses to a programme, a page to the one above it. */
function isPart(entry: Entry, collection: string, id: number): boolean {
  if (collection === 'projects') return (entry.collection === 'rooms' || entry.collection === 'materials') && refId(entry.latest.project) === id
  return (collection === 'credentials' || collection === 'pages') && entry.collection === collection && refId(entry.latest.parent) === id
}

async function aboutGlobal(payload: Payload, user: TypedUser, slug: PreviewGlobal): Promise<AboutRecord | null> {
  const [globals, health] = await Promise.all([loadGlobals(payload, user), readHealth(payload, user)])
  const global = globals.find((option) => option.global === slug)
  if (!global) return null
  const findings = health.findings.filter(({ href }) => href === `/admin/globals/${slug}`).map(({ id, level, says }) => ({ id, level, says }))
  const waits = global.state !== 'published'
  return { stands: waits ? 'On the site, without your last changes.' : 'On the site, exactly as you see it here.', tone: waits ? 'waits' : 'live', review: waits ? `/admin/publishing#global:${slug}` : null, parts: [], usedBy: [], findings, hints: null, twins: [], card: null, past: await pastOf(payload, user, `global:${slug}`) }
}

