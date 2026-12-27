import type { CollectionConfig, CollectionSlug } from 'payload'

import { contentAccess } from '@/access'
import { chronicleChange, chronicleDelete } from '@/hooks/chronicle'
import { noGuideWords } from '@/hooks/guide-words'
import { type RevalidationTarget, revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { thinVersions } from '@/hooks/thin-versions'

// What every content collection gets (P1-01 task, section E): drafts and
// versions (20 per document), the published-and-public read rule, and
// revalidation of the public routes that may show it (section H).
export function contentCollectionDefaults(
  collection: CollectionSlug,
  targetsFor: (doc: Record<string, unknown>) => RevalidationTarget[],
): Pick<CollectionConfig, 'access' | 'versions' | 'hooks'> {
  return {
    access: contentAccess,
    versions: { drafts: true, maxPerDoc: 20 },
    hooks: {
      beforeChange: [noGuideWords],
      afterChange: [thinVersions, chronicleChange(collection), revalidateAfterChange(targetsFor)],
      afterDelete: [chronicleDelete(collection), revalidateAfterDelete(targetsFor)],
    },
  }
}
