import config from '@payload-config'
import { getPayload } from 'payload'

import { readAboutRecord } from '@/admin/about-record'

// What the edit view says about its record (ADR-0026). For the logged-in owner
// on an admin host, like every route under /api/control.

export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  const headers = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' }
  if (!user) return new Response('Not Found', { status: 404, headers })
  const query = new URL(request.url).searchParams
  const about = await readAboutRecord(payload, user, { collection: query.get('collection'), id: Number(query.get('id')), global: query.get('global') })
  return about ? Response.json(about, { headers }) : new Response('Not Found', { status: 404, headers })
}
