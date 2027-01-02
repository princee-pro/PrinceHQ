import type { Payload, TypedUser } from 'payload'

import { type SiteCollection, sitePath } from '@/admin/site-path'
import { isPreviewCollection, needsParent, type PreviewCollection, type PreviewGlobal } from '@/content/preview'
import { BESIDE } from '@/hooks/thin-versions'

import { Beside } from './Beside'
import { Undo } from './Undo'

// The ways from the edit view to the site (P2-03 section 1.5, ADR-0022,
// ADR-0034). "Edit beside the page" shows the page next to the form.
// "Preview" opens the real page with every saved change on it, for the owner
// only. "View on site" is the page as visitors have it: it reads the
// published version as the logged-in user, and links only when that version
// is published and public.

type Props = { collection: SiteCollection | PreviewCollection; id?: number | string; payload: Payload; user?: TypedUser | null }

const WITH_PAGE: readonly string[] = ['projects', 'notes', 'education', 'experience', 'credentials', 'rooms', 'pages', 'tours', 'publications'] satisfies SiteCollection[]
const hasPage = (collection: string): collection is SiteCollection => WITH_PAGE.includes(collection)

/** How the panel keeps a draft: Payload's own save, marked so that one sitting leaves one version. */
const DRAFT = `?draft=true&depth=0&fallback-locale=null&${BESIDE}=1`

function Preview({ query }: { query: string }) {
  return (
    <a className="phq-button phq-button--quiet phq-view-on-site phq-preview" href={`/api/preview?${query}`} target="_blank" rel="noopener" title="The real page with your last saved draft on it. Only you can see it. Save the draft first.">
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
        // The address of a room needs its project, that of a page below another needs that one.
        depth: needsParent(collection) ? 1 : 0,
        user,
        overrideAccess: false,
        disableErrors: true,
      })
    : null
  const path = hasPage(collection) ? sitePath(collection, doc as unknown as Record<string, unknown> | null) : null
  return (
    <>
      {isPreviewCollection(collection) ? (
        <>
          <Undo />
          <Beside query={`collection=${collection}&id=${encodeURIComponent(String(id))}`} action={`/api/${collection}/${encodeURIComponent(String(id))}${DRAFT}`} method="PATCH" />
          <Preview query={`collection=${collection}&id=${encodeURIComponent(String(id))}`} />
        </>
      ) : null}
      {path ? (
        <a className="phq-button phq-button--quiet phq-view-on-site" href={path} target="_blank" rel="noopener">
          View on site
        </a>
      ) : null}
    </>
  )
}

/** The same buttons for the pages and settings that are not records. */
export function PreviewGlobalControl({ global, user }: { global: PreviewGlobal; user?: TypedUser | null }) {
  if (!user) return null
  return (
    <>
      <Undo />
      <Beside query={`global=${global}`} action={`/api/globals/${global}${DRAFT}`} method="POST" />
      <Preview query={`global=${global}`} />
    </>
  )
}
