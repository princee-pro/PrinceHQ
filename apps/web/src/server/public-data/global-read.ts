import 'server-only'

import { isEligible, type PublicRecord } from './eligibility'
import { ANONYMOUS, MEDIA_SELECT, payloadClient } from './values'

// The one anonymous read of a global: the published version only, with the
// caller's explicit field list. Internal to the public-data module, and
// deliberately not re-exported by index.ts: pages get each global through
// its own function, so no page can ask for a private field such as the
// Contact global's email address.

export type GlobalSlug = 'profile' | 'site-settings' | 'wings' | 'contact' | 'profiles' | 'about' | 'home' | 'navigation' | 'words'

export async function findPublishedGlobal(
  slug: GlobalSlug,
  select: Record<string, true>,
  depth = 0,
  populate: Record<string, Record<string, true>> = { media: MEDIA_SELECT },
): Promise<PublicRecord | null> {
  const payload = await payloadClient()
  try {
    const doc: unknown = await payload.findGlobal({
      slug,
      ...ANONYMOUS,
      depth,
      select: { ...select, _status: true },
      ...(depth > 0 ? { populate } : {}),
    })
    return isEligible(doc, 'global') ? doc : null
  } catch (error) {
    if (error instanceof Error && error.name === 'Forbidden') return null
    throw error
  }
}
