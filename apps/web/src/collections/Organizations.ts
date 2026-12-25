import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Organizations: CollectionConfig = {
  slug: 'organizations',
  labels: { singular: 'Organisation', plural: 'Organisations' },
  admin: {
    group: ADMIN_GROUP.record,
    description: 'Schools, employers and issuers. Named on the public records that link to them, when public.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('organizations')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', required: true },
    // Lets content packages refer to an organisation (P2-01 section 5).
    slugField({ required: false }),
    { name: 'website', type: 'text' },
    ...contentFields,
  ],
}
