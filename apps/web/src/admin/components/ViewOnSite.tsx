import type { Payload, TypedUser } from 'payload'

import { type SiteCollection, sitePath } from '@/admin/site-path'
import { isPreviewCollection, type PreviewCollection, type PreviewGlobal } from '@/content/preview'

// The two ways from the edit view to the site (P2-03 section 1.5, ADR-0022).
// "Preview" opens the real page with every saved change on it, for the owner
// only. "View on site" is the page as visitors have it: it reads the
// published version as the logged-in user, and links only when that version
// is published and public.

type Props = { collection: SiteCollection | PreviewCollection; id?: number | string; payload: Payload; user?: TypedUser | null }

const WITH_PAGE: readonly string[] = ['projects', 'notes', 'education', 'experience', 'credentials', 'rooms'] satisfies SiteCollection[]
const hasPage = (collection: string): collection is SiteCollection => WITH_PAGE.includes(collection)

function Preview({ query }: { query: string }) {
  return (
    <a className="phq-button phq-button--quiet phq-view-on-site" href={`/api/preview?${query}`} target="_blank" rel="noopener" title="The real page with your last saved draft on it. Only you can see it. Save the draft first.">
      Preview
    </a>
  )
}

export async function ViewOnSite({ collection, id, payload, user }: Props) {
  if (id === undefined || !user) return null
  const doc = hasPage(collection)
    ? await payload.findByID({
        collection,
        id,
        draft: false,
        // A room page needs its project's address.
        depth: collection === 'rooms' ? 1 : 0,
        user,
        overrideAccess: false,
        disableErrors: true,
      })
    : null
  const path = hasPage(collection) ? sitePath(collection, doc as unknown as Record<string, unknown> | null) : null
  return (
    <>
      {isPreviewCollection(collection) ? <Preview query={`collection=${collection}&id=${encodeURIComponent(String(id))}`} /> : null}
      {path ? (
        <a className="phq-button phq-button--quiet phq-view-on-site" href={path} target="_blank" rel="noopener">
          View on site
        </a>
      ) : null}
    </>
  )
}

/** The same button for the pages and settings that are not records. */
export function PreviewGlobalControl({ global, user }: { global: PreviewGlobal; user?: TypedUser | null }) {
  return user ? <Preview query={`global=${global}`} /> : null
}
