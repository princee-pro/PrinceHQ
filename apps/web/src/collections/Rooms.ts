import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { blocksField, ROOM_BLOCKS } from '@/blocks/exhibit-blocks'
import { PART_STATES, ROOM_DRAWINGS } from '@/content/options'
import { contentFields, orderField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * The pages of a project's room (ADR-0021): /projects/<project>/<page>. A
 * project with published pages here gets its own second level of navigation;
 * adding, renaming, reordering or withdrawing a page changes it by itself.
 */
export const Rooms: CollectionConfig = {
  slug: 'rooms',
  labels: { singular: 'Project page', plural: 'Project pages' },
  admin: {
    group: ADMIN_GROUP.exhibits,
    description: 'Pages inside a project, for example the architecture or the decisions of AXIIS. Ordered by "order" within their project.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'project', 'order', 'visibility', '_status'],
    listSearchableFields: ['title', 'navLabel', 'slug'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('rooms')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  indexes: [{ fields: ['project', 'slug'], unique: true }],
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 80 },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      required: true,
      index: true,
      admin: { position: 'sidebar', description: 'The project this page belongs to. It shows only while that project is public too.' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      maxLength: 60,
      admin: { position: 'sidebar', description: 'The last part of the address: lower-case letters, digits and hyphens. Two pages of one project cannot share it.' },
      validate: (value: string | null | undefined) => (typeof value === 'string' && SLUG_PATTERN.test(value) ? true : 'Use lower-case letters, digits and single hyphens.'),
    },
    orderField,
    { name: 'navLabel', type: 'text', maxLength: 22, admin: { description: 'The name in the tabs: one to three words. Empty: the title.' } },
    { name: 'lede', type: 'textarea', maxLength: 400, admin: { description: 'One or two sentences under the title.' } },
    { name: 'state', type: 'select', options: PART_STATES, admin: { description: 'How far the thing on this page has got. Shown under the title. Leave it empty for a page that covers several.' } },
    { name: 'drawing', type: 'select', defaultValue: 'project', options: ROOM_DRAWINGS },
    blocksField('The page, block by block. A heading on a block makes it a part of the page.', ROOM_BLOCKS),
    ...contentFields,
  ],
}
