import type { NavEntry, NavSection } from './navigation'

// Pages the owner makes himself (ADR-0035): one address of their own, and at
// most one level below it. No server imports: the Control Room's config, the
// public pages, the proxy's config and the tests share it.

/**
 * First parts of an address that the site uses itself. A page of the owner's
 * can never stand on one of them: tests/unit/own-pages.test.ts compares this
 * list with the routes, the moved addresses and the public folder.
 */
export const RESERVED: readonly string[] = [
  'about', 'admin', 'api', 'archive', 'ask', 'collections', 'colophon', 'contact', 'correspondence', 'credentials', 'cv', 'downloads', 'drawings', 'education', 'enhance', 'exhibits', 'experience',
  'feed', 'figures', 'laboratory', 'media', 'not-found', 'numbers', 'parts', 'projects', 'record', 'refresh', 'research', 'robots', 'search', 'search-index', 'share', 'site-pages', 'sitemap', 'skills', 'tours', 'words', 'work', 'writing',
]
export const isReserved = (slug: string): boolean => RESERVED.includes(slug)

/** Where a link to the page stands. The sections are entries of the header that open a panel. */
export const OWN_PLACES = [
  { label: 'Under Projects', value: 'projects' },
  { label: 'Under Experience', value: 'experience' },
  { label: 'Under Education', value: 'education' },
  { label: 'Under About', value: 'about' },
  { label: 'In the header, as an entry of its own', value: 'header' },
  { label: 'In the footer of every page', value: 'footer' },
  { label: 'Nowhere: people find it through the search or a link', value: 'nowhere' },
] as const
export type OwnPlace = (typeof OWN_PLACES)[number]['value']

/** Where the pages are made. Visitors never see this address: next.config.ts leads /now to it, and it back to /now. */
export const OWN_ROUTE = '/site-pages'

/** The address of a page: /now, or /now/2025 for a page below it. */
export const ownPath = (slug: string, parent?: string | null): string => (parent ? `/${encodeURIComponent(parent)}/${encodeURIComponent(slug)}` : `/${encodeURIComponent(slug)}`)

export type OwnLink = { slug: string; label: string; note: string; place: OwnPlace }


/** The menu entry of a page, or null when it is linked elsewhere. */
export function ownEntry(page: OwnLink): (NavEntry & { header: boolean }) | null {
  if (page.place === 'nowhere' || page.place === 'footer') return null
  const parent = page.place === 'header' ? undefined : (page.place satisfies NavSection)
  return { key: `own:${page.slug}`, label: page.label, href: ownPath(page.slug), note: page.note, parent, header: page.place === 'header' }
}
