import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Organizations: CollectionConfig = {
  slug: 'organizations',
  defaultSort: 'name',
  labels: { singular: 'Organisation', plural: 'Organisations' },
  admin: {
    description: 'Employers, schools and issuers. A public record names one only while it is public itself.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'organizations' }) } },
  },
  ...contentCollectionDefaults('organizations', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    // Lets content packages refer to an organisation (P2-01 section 5).
    slugField({ required: false }),
    { name: 'website', type: 'text', label: 'Its website', admin: { description: 'Begins with https.' } },
    ...contentFields,
  ],
}
