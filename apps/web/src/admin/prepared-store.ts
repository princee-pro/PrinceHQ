import 'server-only'

import type { Payload, TypedUser } from 'payload'

import { formatDay, plural } from '@/content/format'

import { readKey, skillCards, withSkills } from './confirm'
import type { Answer } from './confirm-store'
import { type Doc, loadContent } from './content'
import { changeOf, type Item, type Note, preparedItems, readNotes, toLink } from './prepared'
import { PREPARED, readNote, readPreference, SETTLED, writePreference } from './preferences'
import { readHealth } from './site-health'

// What the part "Prepared for you" reads and writes (ADR-0043). Everything
// runs as the person who is signed in. A yes becomes a draft of the record;
// a no is remembered in his own preferences, and nothing else changes.

const refuse = (says: string): Answer => ({ ok: false, says })
const asDraft = (user: TypedUser) => ({ user, overrideAccess: false, depth: 0, draft: true }) as const

export type Prepared = { items: Item[]; notes: Note[]; settled: number; /** When the notes were prepared. */ asOf: string | null }

export async function readPrepared(payload: Payload, user: TypedUser): Promise<Prepared> {
  const [entries, { findings }, kept, settled] = await Promise.all([loadContent(payload, user), readHealth(payload, user), readNote(payload, user, PREPARED), readPreference(payload, user, SETTLED)])
  const notes = readNotes(kept)
  const { cards } = skillCards(entries)
  const asOf = typeof (kept as Doc | null)?.asOf === 'string' ? formatDay(String((kept as Doc).asOf)) : null
  return { items: preparedItems({ cards, entries, findings, notes, settled: new Set(settled) }), notes, settled: settled.length, asOf }
}

const owner = async (payload: Payload, headers: Headers): Promise<TypedUser | null> => (await payload.auth({ headers })).user
const names = (value: unknown): string[] | null => (Array.isArray(value) && value.length > 0 && value.length <= 400 && value.every((id) => typeof id === 'string' && id.length < 200) ? (value as string[]) : null)

/** These lines are true: each record gets a draft that lists the skills. */
export async function acceptPrepared(payload: Payload, headers: Headers, ids: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  const wanted = names(ids)
  if (!wanted) return refuse('Nothing was chosen.')
  const [entries, { items }] = await Promise.all([loadContent(payload, user), readPrepared(payload, user)])
  const chosen = new Set(items.filter(({ id, skill, key }) => wanted.includes(id) && skill && key).map(({ id }) => id))
  if (chosen.size === 0) return refuse('These lines are no longer there. Load the page again.')
  const { cards } = skillCards(entries)
  const tools = new Set(entries.filter(({ collection, latest }) => collection === 'skills' && latest.kind === 'tool').map(({ id }) => id))
  let changed = 0
  try {
    for (const [key, skills] of toLink(items, chosen, cards)) {
      const place = readKey(key)
      if (!place) continue
      // Read again: two subjects of one school are two changes of one record.
      const latest = (await payload.findByID({ ...asDraft(user), collection: place.kind, id: place.id })) as unknown as Doc
      const change = withSkills(place.kind, latest, place.subject, skills, tools)
      if (!change) continue
      await payload.update({ ...asDraft(user), collection: place.kind, id: place.id, data: { ...change, _status: 'draft' } })
      changed += 1
    }
  } catch (error) {
    return refuse(error instanceof Error ? error.message : 'It could not be saved.')
  }
  return { ok: true, changed, says: `${plural(chosen.size, 'line')} saved, in ${plural(changed, 'draft')}. Visitors see nothing of it until you publish.` }
}

/** Not true, or right as it is, or nothing to say: it is not asked again. */
export async function settlePrepared(payload: Payload, headers: Headers, ids: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  const wanted = names(ids)
  if (!wanted) return refuse('Nothing was chosen.')
  const known = new Set((await readPrepared(payload, user)).items.map(({ id }) => id))
  const now = wanted.filter((id) => known.has(id))
  if (now.length === 0) return refuse('These lines are no longer there. Load the page again.')
  await writePreference(payload, user, SETTLED, [...new Set([...(await readPreference(payload, user, SETTLED)), ...now])])
  return { ok: true, changed: now.length, says: `${plural(now.length, 'line')} settled. Nothing on the site has changed.` }
}

/** Everything he has settled is asked again. */
export async function askAgain(payload: Payload, headers: Headers): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  await writePreference(payload, user, SETTLED, [])
  return { ok: true, changed: 0, says: 'Everything you had settled is on the list again.' }
}

/** Two sources disagree and he takes one of the prepared ways out: a draft of the record. */
export async function takeWay(payload: Payload, headers: Headers, id: unknown, way: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  const [entries, { items, notes }] = await Promise.all([loadContent(payload, user), readPrepared(payload, user)])
  const note = notes.find((one) => one.id === id && items.some((item) => item.id === one.id))
  const chosen = note && Number.isInteger(way) ? note.ways[way as number] : undefined
  const entry = note ? entries.find((one) => `${one.collection}:${String(one.latest.slug ?? '')}` === note.record) : undefined
  if (!note || !chosen || !entry) return refuse('This is no longer there. Load the page again.')
  const skills = new Map(entries.filter(({ collection }) => collection === 'skills').map((skill) => [String(skill.latest.slug), skill.id]))
  const change = changeOf(entry.collection, chosen.change, skills)
  if (!change) return refuse('That is not something this page can change.')
  try {
    await payload.update({ ...asDraft(user), collection: entry.collection, id: entry.id, data: { ...change, _status: 'draft' } as never })
    await writePreference(payload, user, SETTLED, [...new Set([...(await readPreference(payload, user, SETTLED)), note.id])])
  } catch (error) {
    return refuse(error instanceof Error ? error.message : 'It could not be saved.')
  }
  return { ok: true, changed: 1, says: `${entry.title} is changed in a draft. Read it, then publish it.` }
}
