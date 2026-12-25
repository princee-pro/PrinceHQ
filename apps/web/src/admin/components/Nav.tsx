import type { Payload, TypedUser } from 'payload'

import { readPreference } from '@/admin/preferences'

import { NavClient } from './NavClient'

/** The navigation of the Control Room, in place of Payload's list of collections (ADR-0025). */
export async function Nav({ payload, user }: { payload: Payload; user?: TypedUser | null }) {
  const pins = user ? await readPreference(payload, user, 'phq-pins') : []
  return <NavClient savedPins={pins} />
}
