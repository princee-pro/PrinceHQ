'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { checkOutside } from './outside'

/** Asks every address outside the site once. outside.ts authenticates the request before it reads anything. */
export async function checkOutsideAction(): Promise<{ ok: boolean; says: string }> {
  const payload = await getPayload({ config })
  const answer = await checkOutside(payload, await headers())
  if (answer.ok) revalidatePath('/admin/health')
  return answer
}
