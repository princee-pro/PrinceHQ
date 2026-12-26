import config from '@payload-config'
import { getPayload } from 'payload'

import { speaksToLive, tellNow } from '@/live/tell'

export const dynamic = 'force-dynamic'

/** "Tell it again" on the Publishing page (ADR-0033): copies the public files and tells the live site. The owner only. */
export async function POST(request: Request): Promise<Response> {
  const headers = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' }
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return Response.json({ message: 'Log in first.' }, { status: 401, headers })
  if (!speaksToLive()) return Response.json({ message: 'There is no live site yet.' }, { status: 409, headers })
  return Response.json(await tellNow(payload), { headers })
}
