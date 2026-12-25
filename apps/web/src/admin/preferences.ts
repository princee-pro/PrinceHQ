import 'server-only'

import type { Payload, TypedUser } from 'payload'

export const PINS = 'phq-pins'
export const SET_ASIDE = 'phq-set-aside'

/** A list of names the owner saved for himself: his pins, the findings he set aside. */
export async function readPreference(payload: Payload, user: TypedUser, key: typeof PINS | typeof SET_ASIDE): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'payload-preferences',
    depth: 0,
    limit: 1,
    pagination: false,
    user,
    where: { and: [{ key: { equals: key } }, { 'user.relationTo': { equals: user.collection } }, { 'user.value': { equals: user.id } }] },
  })
  const value: unknown = docs[0]?.value
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}
