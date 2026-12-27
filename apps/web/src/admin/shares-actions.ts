'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { saveShare, type ShareAnswer } from './shares-store'

/** The one server action of "Shared links" (ADR-0045). saveShare authenticates the request headers before anything else. */
export async function saveShareAction(share: unknown): Promise<ShareAnswer> {
  const answer = await saveShare(await getPayload({ config }), await headers(), share)
  if (answer.ok) revalidatePath('/admin', 'layout')
  return answer
}
