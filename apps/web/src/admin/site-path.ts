import { ownAddress } from '@/content/preview'

// Where a record lives on the public site (P2-03 section 1.5). Only a
// published, public record with a slug has a page; a credential needs its
// own exhibit too. Anything else has none, so the admin shows no link.

export type SiteCollection = 'projects' | 'notes' | 'education' | 'experience' | 'credentials' | 'rooms' | 'pages' | 'tours' | 'publications'

const BASE: Record<Exclude<SiteCollection, 'pages'>, string> = {
  projects: '/projects',
  credentials: '/credentials',
  education: '/education',
  experience: '/experience',
  notes: '/writing',
  tours: '/tours',
  publications: '/research',
  rooms: '/projects',
}

export function sitePath(collection: SiteCollection, doc: Record<string, unknown> | null | undefined): string | null {
  if (!doc || doc._status !== 'published' || doc.visibility !== 'public') return null
  const slug = typeof doc.slug === 'string' && doc.slug !== '' ? doc.slug : null
  if (!slug) return null
  if (collection === 'pages') {
    // A page below another is public only while that one is (ADR-0035).
    const above = doc.parent as Record<string, unknown> | null | undefined
    if (above && (typeof above !== 'object' || sitePath('pages', above) === null)) return null
    return ownAddress(doc)
  }
  if (collection === 'credentials' && doc.exhibit !== true) return null
  if (collection === 'rooms') {
    // A room page lives under its project, and only while the project is public (ADR-0021).
    const project = doc.project as Record<string, unknown> | null
    const home = typeof project === 'object' ? sitePath('projects', project) : null
    return home ? `${home}/${encodeURIComponent(slug)}` : null
  }
  return `${BASE[collection]}/${encodeURIComponent(slug)}`
}
