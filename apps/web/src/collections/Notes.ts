import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { blocksField } from '@/blocks/exhibit-blocks'
import { NOTE_KINDS } from '@/content/options'
import { internalFields, moreSideFields, remindField, sideFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// Essays and notes for the Writing wing (P2-01 section 2).
export const Notes: CollectionConfig = {
  slug: 'notes',
  defaultSort: '-publishedOn',
  labels: { singular: 'Article', plural: 'Writing' },
  admin: {
    description: 'Essays and shorter notes. The section appears on the site with the first public one.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'publishedOn', 'visibility', '_status', 'updatedAt'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'notes' }) } },
  },
  ...contentCollectionDefaults('notes', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', label: 'Title', required: true },
    { name: 'summary', type: 'textarea', label: 'In two sentences', admin: { description: 'What lists, the search and a shared link show.' } },
    { name: 'body', type: 'richText', label: 'The text' },
    blocksField('Parts below the text: figures, tables, exhibits.'),
    { name: 'tags', type: 'text', label: 'Topics', hasMany: true },
    ...sideFields,
    { name: 'kind', type: 'select', required: true, defaultValue: 'note', options: NOTE_KINDS, admin: { position: 'sidebar' } },
    { name: 'publishedOn', type: 'date', label: 'Its date', admin: { position: 'sidebar', description: 'The date readers see.' } },
    slugField(),
    remindField,
    ...moreSideFields,
    ...internalFields,
  ],
}
