import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { readBoundaryConfig } from './host-boundary'

/** Whether this request comes from a logged-in account of the Control Room, on an admin host. Never throws. */
export async function isOwnerAsking(headers: Headers): Promise<boolean> {
  if (!headers.get('cookie') || !readBoundaryConfig().adminHosts.has((headers.get('host') ?? '').trim().toLowerCase())) return false
  try {
    return Boolean((await (await getPayload({ config })).auth({ headers })).user)
  } catch {
    return false
  }
}
