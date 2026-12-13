import type { CollectionConfig } from 'payload'

import { contentFields } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Experience: CollectionConfig = {
  slug: 'experience',
  admin: { useAsTitle: 'role', defaultColumns: ['role', 'organization', 'visibility', '_status'] },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'role', type: 'text', required: true },
    { name: 'organization', type: 'relationship', relationTo: 'organizations' },
    {
      name: 'organizationConfidential',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: "Hide the organization's name on the public site." },
    },
    { name: 'startDate', type: 'date' },
    { name: 'endDate', type: 'date' },
    { name: 'summary', type: 'textarea' },
    ...contentFields,
  ],
}
