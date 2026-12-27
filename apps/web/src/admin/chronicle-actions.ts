'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { bringBack, forget, type PastAnswer, seenPast } from './chronicle-store'

// The server actions of "What was public" (ADR-0048). Each hands the request
// headers to chronicle-store.ts, which authenticates them first.

async function run(work: (payload: Awaited<ReturnType<typeof getPayload>>, from: Headers) => Promise<PastAnswer>): Promise<PastAnswer> {
  const answer = await work(await getPayload({ config }), await headers())
  if (answer.ok) revalidatePath('/admin', 'layout')
  return answer
}
export async function bringBackAction(id: unknown): Promise<PastAnswer> {
  return run((payload, from) => bringBack(payload, from, id))
}
export async function forgetAction(id: unknown): Promise<PastAnswer> {
  return run((payload, from) => forget(payload, from, id))
}
export async function seenPastAction(): Promise<PastAnswer> {
  return run((payload, from) => seenPast(payload, from))
}
