'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { publishFromQueue, type PublishOutcome } from './review'

export type ReviewActionState = PublishOutcome | null

// The review queue's only server action (P2-03 section 1.4). It reads the
// form and hands the request headers to publishFromQueue, which
// authenticates them and refuses an anonymous call before anything else.
// A row button posts `one` = "<mode>|<key>"; the selection buttons post
// `mode` and every checked `item`.
export async function publishSelection(_previous: ReviewActionState, form: FormData): Promise<ReviewActionState> {
  const payload = await getPayload({ config })
  const one = form.get('one')
  const [mode, keys] =
    typeof one === 'string' && one.includes('|')
      ? [one.slice(0, one.indexOf('|')), [one.slice(one.indexOf('|') + 1)]]
      : [form.get('mode'), form.getAll('item')]
  const outcome = await publishFromQueue(payload, { headers: await headers(), keys, mode })
  if (outcome.ok && outcome.succeeded.length > 0) revalidatePath('/admin', 'layout')
  return outcome
}
