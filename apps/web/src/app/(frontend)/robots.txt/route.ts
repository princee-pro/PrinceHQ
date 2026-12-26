import { robotsTxt } from '@/content/share'
import { siteUrl } from '@/content/site-url'

export const dynamic = 'force-dynamic'

export function GET(request: Request): Response {
  return new Response(robotsTxt(siteUrl(), request.headers.get('host')), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' } })
}
