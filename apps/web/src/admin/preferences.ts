import 'server-only'

import type { Payload, TypedUser, Where } from 'payload'

export const PINS = 'phq-pins'
export const SET_ASIDE = 'phq-set-aside'
/** The records whose skills he confirmed (ADR-0039). */
export const CONFIRMED = 'phq-confirmed'
/** What the links to other sites answered, and when (ADR-0041). */
export const OUTSIDE = 'phq-outside'
/** Notes prepared outside this site for him to confirm, and what he has settled (ADR-0043). */
export const PREPARED = 'phq-prepared'
export const SETTLED = 'phq-settled'
export type PreferenceKey = typeof PINS | typeof SET_ASIDE | typeof CONFIRMED | typeof SETTLED
/** The lists he keeps: saved filters and saved selections (ADR-0044). */
export const VIEWS = 'phq-views'
/** When he last looked at what was public (ADR-0048). */
export const VISITED = 'phq-visited'
/** Notes that are not a list of names. */
export type NoteKey = typeof OUTSIDE | typeof PREPARED | typeof VIEWS | typeof VISITED

const mine = (user: TypedUser, key: PreferenceKey | NoteKey): Where => ({ and: [{ key: { equals: key } }, { 'user.relationTo': { equals: user.collection } }, { 'user.value': { equals: user.id } }] })

/** One thing the owner's Control Room remembers for him. */
export async function readNote(payload: Payload, user: TypedUser, key: PreferenceKey | NoteKey): Promise<unknown> {
  const { docs } = await payload.find({ collection: 'payload-preferences', depth: 0, limit: 1, pagination: false, user, where: mine(user, key) })
  return docs[0]?.value ?? null
}
/** Payload's own form of a preference, so that its client reads the same one. */
export async function writeNote(payload: Payload, user: TypedUser, key: PreferenceKey | NoteKey, value: string[] | Record<string, unknown>): Promise<void> {
  const { docs } = await payload.update({ collection: 'payload-preferences', depth: 0, user, where: mine(user, key), data: { value } })
  if (docs.length === 0) await payload.create({ collection: 'payload-preferences', depth: 0, user, data: { key, value, user: { relationTo: user.collection, value: user.id } } })
}

/** A list of names the owner saved for himself: his pins, the findings he set aside. */
export async function readPreference(payload: Payload, user: TypedUser, key: PreferenceKey): Promise<string[]> {
  const value = await readNote(payload, user, key)
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}
export const writePreference = (payload: Payload, user: TypedUser, key: PreferenceKey, value: string[]): Promise<void> => writeNote(payload, user, key, value)
