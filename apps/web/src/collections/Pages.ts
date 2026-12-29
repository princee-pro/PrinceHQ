import type { CollectionConfig, RelationshipFieldSingleValidation, Where } from 'payload'

import { editControls } from '@/admin/edit-view'
import { blocksField, ROOM_BLOCKS } from '@/blocks/exhibit-blocks'
import { ROOM_DRAWINGS } from '@/content/options'
import { OWN_PLACES, RESERVED } from '@/content/own-pages'
import { internalFields, moreSideFields, orderField, remindField, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

const id = (value: unknown): number | null => (typeof value === 'number' ? value : typeof value === 'object' && value !== null ? Number((value as { id?: unknown }).id) || null : null)

/** One level below a page, and no page below itself. The address says which, so it has to stay true. */
const validParent: RelationshipFieldSingleValidation = async (value, { id: own, req }) => {
  const parent = id(value)
  if (parent === null) return true
  if (parent === own) return 'A page cannot be below itself.'
  const above = await req.payload.findByID({ collection: 'pages', id: parent, depth: 0, draft: true, req, disableErrors: true })
  if (!above) return 'That page is not there any more.'
  if (id(above.parent) !== null) return `“${above.title}” is already below another page. Choose a page of the first level.`
  if (own === undefined) return true
  const { totalDocs } = await req.payload.count({ collection: 'pages', where: { parent: { equals: own } }, req })
  return totalDocs === 0 ? true : 'This page has pages below it, so it stays on the first level.'
}

/**
 * Pages the owner makes himself (ADR-0035): /now, or /now/2025 below it, from
 * the same parts as every other page. The site's own addresses are refused.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  defaultSort: 'order',
  labels: { singular: 'Page of your own', plural: 'Pages of your own' },
  admin: {
    description: 'Pages you make yourself, with an address of their own and a place in the menu.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'parent', 'place', 'visibility', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'navLabel', 'slug'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'pages' }) } },
  },
  ...contentCollectionDefaults('pages', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', label: 'Name', required: true, maxLength: 80 },
    tabs([
      {
        label: 'The page',
        fields: [
          { name: 'lede', type: 'textarea', label: 'Opening', maxLength: 400, admin: { description: 'One or two sentences under the title. The search and shared links show them too.' } },
          blocksField('The page, part by part. A part with a heading gets a place in the contents.', ROOM_BLOCKS),
        ],
      },
      {
        label: 'How it opens',
        fields: [
          { name: 'navLabel', type: 'text', label: 'Its name in the menu', maxLength: 18, admin: { description: 'One to three words. Empty: the name above.' } },
          // Since ADR-0050 a page opens with its title and its content. The stored choice stays.
          { name: 'drawing', type: 'select', options: ROOM_DRAWINGS.filter((drawing) => typeof drawing === 'object' && drawing.value !== 'project'), admin: { hidden: true } },
          { name: 'showUpdated', type: 'checkbox', label: 'Say when it was last changed', defaultValue: false, admin: { description: 'For a page that is true for a while, like what you are doing now.' } },
        ],
      },
      { label: 'For yourself', description: 'Nothing here is ever public.', fields: internalFields },
    ]),
    ...sideFields,
    {
      name: 'place',
      type: 'select',
      label: 'Where a link to it stands',
      required: true,
      defaultValue: 'about',
      options: [...OWN_PLACES],
      admin: { position: 'sidebar', description: 'Every page is in the search as well.', condition: (data) => id(data?.parent) === null },
    },
    {
      name: 'parent',
      type: 'relationship',
      label: 'Below which page',
      relationTo: 'pages',
      index: true,
      filterOptions: ({ id: own }): Where => ({ and: [{ parent: { exists: false } }, { id: { not_equals: own ?? 0 } }] }),
      validate: validParent,
      admin: { position: 'sidebar', description: 'Empty for a page of its own. A page below another is listed at the end of it, and is public only while that one is.' },
    },
    slugField({ taken: [...RESERVED] }),
    orderField,
    remindField,
    ...moreSideFields,
  ],
}
