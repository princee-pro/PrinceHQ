import type { CollectionConfig } from 'payload'

import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Organizations: CollectionConfig = {
  slug: 'organizations',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'visibility', '_status'] },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', required: true },
    // Lets content packages refer to an organisation (P2-01 section 5).
    slugField({ required: false }),
    { name: 'website', type: 'text' },
    ...contentFields,
  ],
}
