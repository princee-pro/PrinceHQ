import type { Payload, TypedUser } from 'payload'

import { type SiteCollection, sitePath } from '@/admin/site-path'

// "View on site" on the edit view (P2-03 section 1.5). It reads the
// document's published version as the logged-in user, and links only when
// that version is published and public; never for a draft-only or a private
// record. The collection comes from the component's serverProps in the
// collection config.

type Props = { collection: SiteCollection; id?: number | string; payload: Payload; user?: TypedUser | null }

export async function ViewOnSite({ collection, id, payload, user }: Props) {
  if (id === undefined || !user) return null
  const doc = await payload.findByID({
    collection,
    id,
    draft: false,
    // A room page needs its project's address.
    depth: collection === 'rooms' ? 1 : 0,
    user,
    overrideAccess: false,
    disableErrors: true,
  })
  const path = sitePath(collection, doc as unknown as Record<string, unknown> | null)
  if (!path) return null
  return (
    <a className="phq-button phq-button--quiet phq-view-on-site" href={path} target="_blank" rel="noopener">
      View on site
    </a>
  )
}
