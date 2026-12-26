import { pagesOf, sitemapXml } from '@/content/share'
import { siteUrl } from '@/content/site-url'
import { listSearchIndex } from '@/server/public-data'

export const dynamic = 'force-dynamic'

/** Every page a visitor can open, from the same list as the search: nobody maintains it, and a withdrawn page leaves it at once. */
export async function GET(): Promise<Response> {
  const base = siteUrl()
  if (!base) return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  const paths = pagesOf(await listSearchIndex()).map(({ url }) => url)
  return new Response(sitemapXml(base, ['/', ...paths]), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } })
}
