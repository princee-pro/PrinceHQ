import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { DECISION_STATUSES } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// A selection of decision records for the Colophon (P2-01 section 2).
export const DecisionRecords: CollectionConfig = {
  slug: 'decision-records',
  defaultSort: 'number',
  labels: { singular: 'Decision', plural: 'Decisions' },
  admin: {
    description: 'The decisions behind this site that you want visitors to read. They fill “How this site works”.',
    useAsTitle: 'title',
    defaultColumns: ['number', 'title', 'decisionStatus', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'decision-records' }) } },
  },
  ...contentCollectionDefaults('decision-records', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'number', type: 'number', required: true, min: 0, index: true },
    { name: 'title', type: 'text', required: true },
    slugField(),
    // Not "status": Payload would name its enum like the drafts field "_status".
    { name: 'decisionStatus', type: 'select', label: 'How it stands', required: true, defaultValue: 'accepted', options: DECISION_STATUSES },
    { name: 'summary', type: 'textarea', label: 'In two sentences' },
    { name: 'body', type: 'richText', label: 'The decision' },
    ...contentFields,
  ],
}
