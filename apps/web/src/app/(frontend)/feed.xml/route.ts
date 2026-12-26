import { feedXml } from '@/content/share'
import { siteUrl } from '@/content/site-url'
import { getSiteSettings, listNotes } from '@/server/public-data'

import { FALLBACK_SITE_NAME } from '../_components/frame'

export const dynamic = 'force-dynamic'

/** The articles, for a reader who follows without an account. There is a feed once there is an address and an article. */
export async function GET(): Promise<Response> {
  const base = siteUrl()
  const [settings, notes] = base ? await Promise.all([getSiteSettings(), listNotes()]) : [null, []]
  if (!base || notes.length === 0) return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  const name = settings?.siteName ?? FALLBACK_SITE_NAME
  return new Response(feedXml(base, { name, author: settings?.ownerName ?? name, description: settings?.description ?? null }, notes), {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  })
}
