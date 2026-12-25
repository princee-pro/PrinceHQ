import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { blocksField } from '@/blocks/exhibit-blocks'
import { NOTE_KINDS } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// Essays and notes for the Writing wing (P2-01 section 2).
export const Notes: CollectionConfig = {
  slug: 'notes',
  labels: { singular: 'Article', plural: 'Writing' },
  admin: {
    group: ADMIN_GROUP.exhibits,
    description: 'Essays and notes. Feeds /writing and search, with their publication dates.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'publishedOn', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('notes')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'kind', type: 'select', required: true, defaultValue: 'note', options: NOTE_KINDS },
    { name: 'publishedOn', type: 'date', admin: { position: 'sidebar', description: 'The date shown with the note.' } },
    { name: 'summary', type: 'textarea' },
    { name: 'body', type: 'richText' },
    blocksField('Optional exhibit blocks after the body.'),
    { name: 'tags', type: 'text', hasMany: true },
    ...contentFields,
  ],
}
