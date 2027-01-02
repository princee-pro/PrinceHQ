import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { blocksField, ROOM_BLOCKS } from '@/blocks/exhibit-blocks'
import { PART_STATES, ROOM_DRAWINGS } from '@/content/options'
import { addressFromName, internalFields, moreSideFields, orderField, remindField, sideFields, tabs, validAddress } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

/**
 * The pages of a project's room (ADR-0021): /projects/<project>/<page>. A
 * project with published pages here gets its own second level of navigation;
 * adding, renaming, reordering or withdrawing a page changes it by itself.
 */
export const Rooms: CollectionConfig = {
  slug: 'rooms',
  defaultSort: 'order',
  labels: { singular: 'Project page', plural: 'Project pages' },
  admin: {
    description: 'The pages inside a project, for example how AXIIS works, or what it decided.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'project', 'order', 'visibility', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'navLabel', 'slug'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'rooms' }) } },
  },
  ...contentCollectionDefaults('rooms', () => EVERY_PUBLIC_ROUTE),
  indexes: [{ fields: ['project', 'slug'], unique: true }],
  fields: [
    { name: 'title', type: 'text', label: 'Name', required: true, maxLength: 80 },
    tabs([
      {
        label: 'The page',
        fields: [
          { name: 'lede', type: 'textarea', label: 'Opening', maxLength: 400, admin: { description: 'One or two sentences under the title.' } },
          blocksField('The page, part by part. A part with a heading gets a place in the contents.', ROOM_BLOCKS),
        ],
      },
      {
        label: 'How it opens',
        fields: [
          { name: 'navLabel', type: 'text', label: 'Its name in the tabs', maxLength: 22, admin: { description: 'One to three words. Empty: the name above.' } },
          { name: 'state', type: 'select', label: 'How far the thing on this page is', options: PART_STATES, admin: { description: 'Shown under the title. Empty for a page that covers several things.' } },
          // Since ADR-0050 a page opens with its title and its content. The stored choice stays.
          { name: 'drawing', type: 'select', defaultValue: 'project', options: ROOM_DRAWINGS, admin: { hidden: true } },
        ],
      },
      { label: 'For yourself', description: 'Nothing here is ever public.', fields: internalFields },
    ]),
    ...sideFields,
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      required: true,
      index: true,
      admin: { position: 'sidebar', description: 'The page shows only while this project is public too.' },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Address',
      required: true,
      index: true,
      maxLength: 60,
      admin: { position: 'sidebar', description: 'The last part of its address: lower-case letters, digits and hyphens. Empty: made from the name. Two pages of one project cannot share it.' },
      hooks: { beforeValidate: [addressFromName] },
      validate: validAddress,
    },
    orderField,
    remindField,
    ...moreSideFields,
  ],
}
