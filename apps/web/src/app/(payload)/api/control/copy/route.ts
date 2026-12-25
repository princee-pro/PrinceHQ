import config from '@payload-config'
import { getPayload } from 'payload'

import { readCopy } from '@/admin/backups'

// A full copy of the owner's content as one file (ADR-0025). Under /api, so it
// answers only on an admin host, and only to a logged-in owner. It holds
// private drafts and notes: it is made for him and kept nowhere.

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  const headers = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' }
  if (!user) return new Response('Not Found', { status: 404, headers })
  const copy = await readCopy(payload, user, new URL(request.url).searchParams.get('messages') === '1')
  const at = new Date().toISOString()
  return new Response(JSON.stringify({ ...copy, takenAt: at }, null, 1), {
    headers: { ...headers, 'content-type': 'application/json; charset=utf-8', 'content-disposition': `attachment; filename="princehq-content-${at.slice(0, 16).replace(/[:T]/g, '-')}.json"` },
  })
}
