import type { CollectionConfig } from 'payload'

import { DISCIPLINES } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// No percentages or proficiency levels: skills link to evidence instead.
export const Skills: CollectionConfig = {
  slug: 'skills',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'discipline', 'visibility', '_status'] },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField(),
    { name: 'discipline', type: 'select', required: true, options: DISCIPLINES },
    ...contentFields,
  ],
}
