// What can be previewed, and on which page (ADR-0022). No server imports: the
// Control Room's config, the preview route and the tests share it.

import { ownPath } from './own-pages'
import { tourHref } from './tours'

export const PREVIEW_COLLECTIONS = [
  'projects',
  'rooms',
  'pages',
  'tours',
  'materials',
  'notes',
  'publications',
  'education',
  'experience',
  'credentials',
  'organizations',
  'skills',
  'decision-records',
] as const
export type PreviewCollection = (typeof PREVIEW_COLLECTIONS)[number]

/** The collections with drafts. Media has none. */
export const VERSIONED: ReadonlySet<PreviewCollection> & ReadonlySet<string> = new Set(PREVIEW_COLLECTIONS)

export const isPreviewCollection = (value: string | null | undefined): value is PreviewCollection => PREVIEW_COLLECTIONS.some((name) => name === value)

const GLOBAL_PAGES = {
  home: '/',
  'site-settings': '/',
  navigation: '/',
  profile: '/about',
  about: '/about',
  wings: '/projects',
  contact: '/contact',
  profiles: '/contact',
  words: '/words',
} as const
export type PreviewGlobal = keyof typeof GLOBAL_PAGES

export const isPreviewGlobal = (value: string | null | undefined): value is PreviewGlobal => typeof value === 'string' && Object.hasOwn(GLOBAL_PAGES, value)
export const globalPage = (slug: PreviewGlobal): string => GLOBAL_PAGES[slug]

const BASE: Partial<Record<PreviewCollection, string>> = {
  projects: '/projects',
  credentials: '/credentials',
  education: '/education',
  experience: '/experience',
  notes: '/writing',
  publications: '/research',
  skills: '/skills',
}
/** Whose page can only be named with what it belongs to in hand: its project, or the page above it. */
export const needsParent = (collection: string): boolean => collection === 'rooms' || collection === 'materials' || collection === 'pages'

/** /now, or /now/2025. Null while the page above it is only a number: its address is not known then. */
export function ownAddress(doc: Record<string, unknown>): string | null {
  const slug = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null)
  const own = slug(doc.slug)
  if (!own) return null
  if (doc.parent === null || doc.parent === undefined) return ownPath(own)
  const above = typeof doc.parent === 'object' ? slug((doc.parent as Record<string, unknown>).slug) : null
  return above ? ownPath(own, above) : null
}

/** Records without a page of their own, and the page that shows them. */
const SHOWN_ON: Partial<Record<PreviewCollection, string>> = { organizations: '/experience', 'decision-records': '/colophon' }

/** The page of a record, whether or not visitors may see it. Null while it has no address yet. */
export function recordPage(collection: PreviewCollection, doc: Record<string, unknown> | null | undefined): string | null {
  const slug = typeof doc?.slug === 'string' && doc.slug !== '' ? encodeURIComponent(doc.slug) : null
  if (!doc) return null
  if (SHOWN_ON[collection]) return SHOWN_ON[collection]
  if (!slug) return null
  if (collection === 'credentials' && doc.exhibit !== true) return '/credentials'
  if (collection === 'pages') return ownAddress(doc)
  if (collection === 'tours') return typeof doc.slug === 'string' && doc.slug !== '' ? tourHref(doc.slug) : null
  if (collection === 'rooms' || collection === 'materials') {
    const project = doc.project as Record<string, unknown> | null | undefined
    const home = typeof project === 'object' && project !== null && typeof project.slug === 'string' ? `/projects/${encodeURIComponent(project.slug)}` : null
    if (collection === 'rooms') return home ? `${home}/${slug}` : null
    return doc.kind === 'cv' ? '/cv' : home
  }
  return `${BASE[collection]}/${slug}`
}

/** A path on this site and nothing else: "/projects/axiis", never "//host" or a full address. */
export const sitePathOnly = (value: string | null | undefined): string =>
  value && /^\/(?!\/)[\w\-./]*(?:\?[\w\-=&%+.]*)?$/.test(value) && !value.includes('..') && !/^\/(?:api|admin)(?:\/|$)/i.test(value) ? value : '/'
