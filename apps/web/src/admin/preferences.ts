import 'server-only'

import type { Payload, TypedUser, Where } from 'payload'

export const PINS = 'phq-pins'
export const SET_ASIDE = 'phq-set-aside'
/** The records whose skills he confirmed (ADR-0039). */
export const CONFIRMED = 'phq-confirmed'
export type PreferenceKey = typeof PINS | typeof SET_ASIDE | typeof CONFIRMED

const mine = (user: TypedUser, key: PreferenceKey): Where => ({ and: [{ key: { equals: key } }, { 'user.relationTo': { equals: user.collection } }, { 'user.value': { equals: user.id } }] })

/** A list of names the owner saved for himself: his pins, the findings he set aside. */
export async function readPreference(payload: Payload, user: TypedUser, key: PreferenceKey): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'payload-preferences',
    depth: 0,
    limit: 1,
    pagination: false,
    user,
    where: mine(user, key),
  })
  const value: unknown = docs[0]?.value
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

/** Payload's own form of a preference, so that its client reads the same list. */
export async function writePreference(payload: Payload, user: TypedUser, key: PreferenceKey, value: string[]): Promise<void> {
  const { docs } = await payload.update({ collection: 'payload-preferences', depth: 0, user, where: mine(user, key), data: { value } })
  if (docs.length === 0) await payload.create({ collection: 'payload-preferences', depth: 0, user, data: { key, value, user: { relationTo: user.collection, value: user.id } } })
}
