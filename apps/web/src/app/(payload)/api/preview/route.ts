import config from '@payload-config'
import { cookies, draftMode } from 'next/headers'
import { getPayload } from 'payload'

import { globalPage, isPreviewCollection, isPreviewGlobal, needsProject, recordPage } from '@/content/preview'
import { FOCUS_COOKIE } from '@/server/preview'

// Opens a page as the owner's saved changes would make it (ADR-0022). Under
// /api, so it answers only on an admin host (src/proxy.ts), and only to a
// logged-in owner. The page is worked out here, never taken from the address.

const gone = () => new Response('Not Found', { status: 404, headers: { 'cache-control': 'no-store' } })

export async function GET(request: Request): Promise<Response> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return gone()

  const query = new URL(request.url).searchParams
  const [collection, slug, id] = [query.get('collection'), query.get('global'), Number(query.get('id'))]
  let page: string | null = null
  let focus: string | null = null
  if (isPreviewGlobal(slug)) page = globalPage(slug)
  else if (isPreviewCollection(collection) && Number.isInteger(id) && id > 0) {
    const doc = await payload.findByID({ collection, id, draft: true, depth: needsProject(collection) ? 1 : 0, user, overrideAccess: false, disableErrors: true })
    page = recordPage(collection, doc as unknown as Record<string, unknown> | null)
    focus = `${collection}:${id}`
  }
  if (!page) return gone()

  const jar = await cookies()
  if (focus) jar.set(FOCUS_COOKIE, focus, { httpOnly: true, sameSite: 'lax', path: '/', secure: new URL(request.url).protocol === 'https:' })
  else jar.delete(FOCUS_COOKIE)
  ;(await draftMode()).enable()
  return new Response(null, { status: 307, headers: { location: page, 'cache-control': 'no-store' } })
}
