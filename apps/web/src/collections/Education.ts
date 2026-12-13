import type { CollectionConfig } from 'payload'

import { EDUCATION_STATUSES } from '@/content/options'
import { contentFields } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Education: CollectionConfig = {
  slug: 'education',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'status', 'visibility', '_status'] },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'institution', type: 'relationship', relationTo: 'organizations' },
    // enumName: Payload would name this enum like the drafts field "_status" and collide.
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_education_record_status',
      required: true,
      defaultValue: 'in-progress',
      options: EDUCATION_STATUSES,
    },
    { name: 'startDate', type: 'date' },
    { name: 'endDate', type: 'date' },
    ...contentFields,
  ],
}
