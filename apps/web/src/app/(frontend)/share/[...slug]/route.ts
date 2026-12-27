import { NAV_ENTRIES } from '@/content/navigation'
import type { ProjectFigureKey } from '@/content/project-figures'
import { pathOfCard } from '@/content/share'
import { siteUrl } from '@/content/site-url'
import { getProfile, getShares, getSiteSettings, listSearchIndex } from '@/server/public-data'
import { type Card, renderCard } from '@/server/share-card'

import { FALLBACK_SITE_NAME } from '../../_components/frame'

export const dynamic = 'force-dynamic'

const KEPT = 80
const kept = new Map<string, Promise<ArrayBuffer>>()

/**
 * The card of a page (ADR-0032). It exists as long as the page does: its
 * words come from the index of the search, so a private or withdrawn page has
 * none. The last cards are kept by what they say, so one is drawn once.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }): Promise<Response> {
  const none = () => new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  const path = pathOfCard((await params).slug)
  if (!path) return none()
  const [entries, settings, profile, shares] = await Promise.all([listSearchIndex(), getSiteSettings(), getProfile(), getShares()])
  const own = shares.get(path)
  // "Explore AXIIS" leads to the same page as AXIIS: the card carries the name.
  const entry = entries.find(({ url, group }) => url === path && group !== 'actions') ?? entries.find(({ url }) => url === path)
  const fixed = NAV_ENTRIES.find(({ href }) => href === path)
  if (!entry && path !== '/') return none()
  const owner = settings?.ownerName ?? profile?.name ?? settings?.siteName ?? FALLBACK_SITE_NAME
  const card: Card = {
    title: own?.title ?? entry?.title ?? owner,
    summary: own?.sentence ?? entry?.summary ?? (path === '/' ? (profile?.title ?? settings?.description ?? null) : null),
    // A page of the menu is its own kind.
    kind: fixed || path === '/' ? null : (entry?.note ?? null),
    owner: path === '/' ? (settings?.siteName ?? FALLBACK_SITE_NAME) : owner,
    address: siteUrl()?.replace('https://', '') ?? (settings?.siteName ?? FALLBACK_SITE_NAME),
    path,
    figure: (entry?.figure ?? null) as ProjectFigureKey | null,
  }
  const key = JSON.stringify(card)
  let drawn = kept.get(key)
  if (!drawn) {
    drawn = renderCard(card).then((response) => response.arrayBuffer())
    kept.set(key, drawn)
    drawn.catch(() => kept.delete(key))
    const oldest = kept.keys().next().value
    if (kept.size > KEPT && oldest !== undefined) kept.delete(oldest)
  }
  return new Response(await drawn, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } })
}
