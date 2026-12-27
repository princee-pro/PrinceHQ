import 'server-only'

import type { Payload, TypedUser } from 'payload'

import { readYear } from '@/content/skill-dates'

import { readKey, withSkills } from './confirm'
import type { Doc } from './content'
import { CONFIRMED, readPreference, writePreference } from './preferences'

// What the page "To confirm" writes (ADR-0039). Everything runs as the person
// the headers authenticate, with overrideAccess: false, and everything is a
// draft: visitors see it only after he publishes it. A confirmation without a
// change writes nothing to the record: it is kept in his own preferences.

export type Answer = { ok: true; changed: number; says: string } | { ok: false; says: string }

const refuse = (says: string): Answer => ({ ok: false, says })
const asDraft = (user: TypedUser) => ({ user, overrideAccess: false, depth: 0, draft: true }) as const
const why = (error: unknown): Answer => refuse(error instanceof Error ? error.message : 'It could not be saved.')

async function owner(payload: Payload, headers: Headers): Promise<TypedUser | null> {
  const { user } = await payload.auth({ headers })
  return user
}

async function remember(payload: Payload, user: TypedUser, key: string, yes: boolean) {
  const now = (await readPreference(payload, user, CONFIRMED)).filter((item) => item !== key)
  await writePreference(payload, user, CONFIRMED, yes ? [...now, key] : now)
}

export async function confirmSkills(payload: Payload, headers: Headers, key: unknown, skills: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  const place = readKey(key)
  if (!place || !Array.isArray(skills) || !skills.every((id) => Number.isInteger(id)) || skills.length > 200) return refuse('That is not something this page can save.')
  const { kind, id, subject } = place
  try {
    const chosen = [...new Set(skills as number[])]
    const { docs } = chosen.length === 0 ? { docs: [] } : await payload.find({ ...asDraft(user), collection: 'skills', pagination: false, where: { id: { in: chosen } }, select: { kind: true } })
    if (docs.length !== chosen.length) return refuse('One of these skills is no longer there. Load the page again.')
    const latest = (await payload.findByID({ ...asDraft(user), collection: kind, id })) as unknown as Doc
    if (kind === 'education' && !((latest.modules ?? []) as Doc[]).some((module) => String(module.id) === subject)) return refuse('This subject is no longer there. Load the page again.')
    const change = withSkills(kind, latest, subject, chosen, new Set(docs.filter((skill) => skill.kind === 'tool').map((skill) => skill.id)))
    if (change) await payload.update({ ...asDraft(user), collection: kind, id, data: { ...change, _status: 'draft' } })
    await remember(payload, user, String(key), true)
    return { ok: true, changed: change ? 1 : 0, says: change ? 'Saved as a draft. It waits under Publishing.' : 'Confirmed as it is.' }
  } catch (error) {
    return why(error)
  }
}

/** Back on the list, as if he had not looked at it. The record stays as it is. */
export async function reopen(payload: Payload, headers: Headers, key: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  if (!readKey(key)) return refuse('That is not something this page can save.')
  await remember(payload, user, String(key), false)
  return { ok: true, changed: 0, says: 'It is on the list again.' }
}

export async function addSubject(payload: Payload, headers: Headers, school: unknown, name: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  const called = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : ''
  if (!Number.isInteger(school) || called === '' || called.length > 120) return refuse('Give the subject a name of at most 120 letters.')
  try {
    const latest = (await payload.findByID({ ...asDraft(user), collection: 'education', id: school as number })) as unknown as Doc
    const modules = (latest.modules ?? []) as Doc[]
    if (modules.some((module) => String(module.name).toLowerCase() === called.toLowerCase())) return refuse(`This school already has ${called}.`)
    await payload.update({ ...asDraft(user), collection: 'education', id: school as number, data: { modules: [...modules, { name: called }], _status: 'draft' } as never })
    return { ok: true, changed: 1, says: `${called} is added as a draft. Now say what it taught you.` }
  } catch (error) {
    return why(error)
  }
}

/** His own word on when he first met a skill. Only the rows that say something new are written. */
export async function saveMet(payload: Payload, headers: Headers, rows: unknown): Promise<Answer> {
  const user = await owner(payload, headers)
  if (!user) return refuse('Log in first.')
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 300) return refuse('Nothing was changed.')
  const wanted: { id: number; metYear: number | null; metUntil: number | null; metAbout: boolean; metHow: string | null; metUnknown: boolean }[] = []
  for (const row of rows as Record<string, unknown>[]) {
    const empty = row?.year === null || row?.year === ''
    const year = empty ? null : readYear(row?.year)
    if (!Number.isInteger(row?.id) || (!empty && year === null)) return refuse('A year is between 1990 and this one.')
    const open = row?.until === undefined || row.until === null || row.until === ''
    const until = open || year === null ? null : readYear(row.until)
    if (!open && year !== null && (until === null || until <= year)) return refuse('The second year of a stretch comes after the first one.')
    const how = typeof row.how === 'string' ? row.how.trim().slice(0, 140) : ''
    wanted.push({ id: row.id as number, metYear: year, metUntil: until, metAbout: row.about !== false, metHow: year === null || how === '' ? null : how, metUnknown: year === null && row.unknown === true })
  }
  let changed = 0
  try {
    for (const { id, ...met } of wanted) {
      const latest = (await payload.findByID({ ...asDraft(user), collection: 'skills', id })) as unknown as Doc
      if ((latest.metYear ?? null) === met.metYear && (latest.metUntil ?? null) === met.metUntil && (latest.metUnknown === true) === met.metUnknown && (met.metYear === null || ((latest.metAbout !== false) === met.metAbout && (latest.metHow || null) === met.metHow))) continue
      await payload.update({ ...asDraft(user), collection: 'skills', id, data: { ...met, _status: 'draft' } })
      changed += 1
    }
  } catch (error) {
    return why(error)
  }
  return { ok: true, changed, says: changed === 0 ? 'Nothing was new.' : `${changed === 1 ? 'One skill is' : `${changed} skills are`} saved as ${changed === 1 ? 'a draft' : 'drafts'}. ${changed === 1 ? 'It waits' : 'They wait'} under Publishing.` }
}
