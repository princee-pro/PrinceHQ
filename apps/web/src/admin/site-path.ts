// Where a record lives on the public site (P2-03 section 1.5). Only a
// published, public record with a slug has a page; a credential needs its
// own exhibit too. Anything else has none, so the admin shows no link.

import type { PreviewCollection, PreviewGlobal } from '@/content/preview'

export type SiteCollection = 'projects' | 'notes' | 'education' | 'experience' | 'credentials' | 'rooms'

const BASE: Record<SiteCollection, string> = {
  projects: '/projects',
  credentials: '/credentials',
  education: '/education',
  experience: '/experience',
  notes: '/writing',
  rooms: '/projects',
}

/** The edit view's "View on site" slot, for a collection config (beforeDocumentControls). */
export const viewOnSiteControl = (collection: SiteCollection | PreviewCollection) => ({
  path: '/admin/components/ViewOnSite#ViewOnSite',
  serverProps: { collection },
})

/** The edit view's "Preview" button of a global (ADR-0022). */
export const previewGlobalControl = (global: PreviewGlobal) => ({
  path: '/admin/components/ViewOnSite#PreviewGlobalControl',
  serverProps: { global },
})

export function sitePath(collection: SiteCollection, doc: Record<string, unknown> | null | undefined): string | null {
  if (!doc || doc._status !== 'published' || doc.visibility !== 'public') return null
  const slug = typeof doc.slug === 'string' && doc.slug !== '' ? doc.slug : null
  if (!slug) return null
  if (collection === 'credentials' && doc.exhibit !== true) return null
  if (collection === 'rooms') {
    // A room page lives under its project, and only while the project is public (ADR-0021).
    const project = doc.project as Record<string, unknown> | null
    const home = typeof project === 'object' ? sitePath('projects', project) : null
    return home ? `${home}/${encodeURIComponent(slug)}` : null
  }
  return `${BASE[collection]}/${encodeURIComponent(slug)}`
}
