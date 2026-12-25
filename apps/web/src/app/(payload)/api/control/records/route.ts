import config from '@payload-config'
import { getPayload } from 'payload'

import { readControlIndex } from '@/admin/control-index'

// The Control Room's own search reads this once and again when something
// changed (ADR-0025). Under /api, so it answers only on an admin host
// (src/proxy.ts), and only to a logged-in owner. It names private drafts:
// nothing may keep a copy.

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  const headers = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' }
  if (!user) return new Response('Not Found', { status: 404, headers })
  return Response.json(await readControlIndex(payload, user), { headers })
}
