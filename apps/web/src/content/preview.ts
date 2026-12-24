// What can be previewed, and on which page (ADR-0022). No server imports: the
// Control Room's config, the preview route and the tests share it.

export const PREVIEW_COLLECTIONS = [
  'projects',
  'rooms',
  'notes',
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
  skills: '/skills',
}
/** Whose page can only be named with its project in hand. */
export const needsProject = (collection: string): boolean => collection === 'rooms'

/** Records without a page of their own, and the page that shows them. */
const SHOWN_ON: Partial<Record<PreviewCollection, string>> = { organizations: '/experience', 'decision-records': '/colophon' }

/** The page of a record, whether or not visitors may see it. Null while it has no address yet. */
export function recordPage(collection: PreviewCollection, doc: Record<string, unknown> | null | undefined): string | null {
  const slug = typeof doc?.slug === 'string' && doc.slug !== '' ? encodeURIComponent(doc.slug) : null
  if (!doc) return null
  if (SHOWN_ON[collection]) return SHOWN_ON[collection]
  if (!slug) return null
  if (collection === 'credentials' && doc.exhibit !== true) return '/credentials'
  if (collection === 'rooms') {
    const project = doc.project as Record<string, unknown> | null | undefined
    return typeof project === 'object' && project !== null && typeof project.slug === 'string' ? `/projects/${encodeURIComponent(project.slug)}/${slug}` : null
  }
  return `${BASE[collection]}/${slug}`
}

/** A path on this site and nothing else: "/projects/axiis", never "//host" or a full address. */
export const sitePathOnly = (value: string | null | undefined): string =>
  value && /^\/(?!\/)[\w\-./]*(?:\?[\w\-=&%+.]*)?$/.test(value) && !value.includes('..') && !/^\/(?:api|admin)(?:\/|$)/i.test(value) ? value : '/'
