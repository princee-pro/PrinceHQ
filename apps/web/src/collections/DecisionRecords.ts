import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { DECISION_STATUSES } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// A selection of decision records for the Colophon (P2-01 section 2).
export const DecisionRecords: CollectionConfig = {
  slug: 'decision-records',
  labels: { singular: 'Decision record', plural: 'Decision records' },
  admin: {
    group: ADMIN_GROUP.archive,
    description: 'Decision records. Feeds the Colophon and search.',
    useAsTitle: 'title',
    defaultColumns: ['number', 'title', 'decisionStatus', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('decision-records')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'number', type: 'number', required: true, min: 0, index: true },
    { name: 'title', type: 'text', required: true },
    slugField(),
    // Not "status": Payload would name its enum like the drafts field "_status".
    { name: 'decisionStatus', type: 'select', required: true, defaultValue: 'accepted', options: DECISION_STATUSES },
    { name: 'summary', type: 'textarea' },
    { name: 'body', type: 'richText' },
    ...contentFields,
  ],
}
