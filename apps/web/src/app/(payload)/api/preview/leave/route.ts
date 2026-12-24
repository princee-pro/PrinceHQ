import { cookies, draftMode } from 'next/headers'

import { sitePathOnly } from '@/content/preview'
import { FOCUS_COOKIE } from '@/server/preview'

// Leaves the preview and shows the same page as visitors see it (ADR-0022).

export async function GET(request: Request): Promise<Response> {
  ;(await draftMode()).disable()
  ;(await cookies()).delete(FOCUS_COOKIE)
  const from = request.headers.get('referer')
  const host = request.headers.get('host')
  let page = '/'
  try {
    const url = from ? new URL(from) : null
    if (url && url.host === host) page = sitePathOnly(`${url.pathname}${url.search}`)
  } catch {
    // An unreadable referer: the homepage.
  }
  return new Response(null, { status: 307, headers: { location: page, 'cache-control': 'no-store' } })
}
