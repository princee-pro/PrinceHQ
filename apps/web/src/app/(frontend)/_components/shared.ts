import type { Metadata } from 'next'

import { cardHref, described } from '@/content/share'
import { siteUrl } from '@/content/site-url'
import { getShares, getSiteSettings, listNotes } from '@/server/public-data'

import { FALLBACK_SITE_NAME } from './frame'

type Page = { title?: string | { absolute: string }; description?: string; publishedOn?: string | null }

/**
 * What a page says about itself to a search engine and to a place where its
 * link is shared: its one address, its words, and its card (ADR-0032). Before
 * the site has an address it only says its title and description.
 */
export async function shared(path: string, { publishedOn, ...given }: Page): Promise<Metadata> {
  const base = siteUrl()
  // Where he wrote other words for a message (ADR-0045), they come before the page's own. The tab keeps the page's title.
  const own = (await getShares()).get(path)
  const said = own?.sentence ?? given.description
  const page = { ...given, ...(said ? { description: described(said) } : {}) }
  if (!base) return page
  const [settings, notes] = await Promise.all([getSiteSettings(), listNotes()])
  const siteName = settings?.siteName ?? FALLBACK_SITE_NAME
  const title = own?.title ?? (typeof page.title === 'string' ? page.title : (page.title?.absolute ?? siteName))
  const description = page.description ?? settings?.description ?? undefined
  return {
    ...page,
    alternates: { canonical: path, ...(notes.length > 0 ? { types: { 'application/atom+xml': [{ url: '/feed.xml', title: `${siteName}: writing` }] } } : {}) },
    openGraph: {
      title,
      description,
      siteName,
      url: path,
      locale: 'en',
      images: [{ url: cardHref(path), width: 1200, height: 630, alt: title }],
      ...(publishedOn ? { type: 'article' as const, publishedTime: new Date(publishedOn).toISOString() } : { type: 'website' as const }),
    },
    twitter: { card: 'summary_large_image' },
  }
}
