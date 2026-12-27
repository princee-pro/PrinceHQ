import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { TOUR_ENDS, validAddressOf, validPart } from '@/content/tours'
import { internalFields, moreSideFields, orderField, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

/**
 * Guided tours (ADR-0038): a visitor's question and the places that answer it.
 * A stop holds an address of this site, chosen from the pages there are, and a
 * sentence on what to look at. A stop whose page is not public is left out.
 */
export const Tours: CollectionConfig = {
  slug: 'tours',
  defaultSort: 'order',
  labels: { singular: 'Guided tour', plural: 'Guided tours' },
  admin: {
    description: 'Short ways through your site for one kind of visitor: a recruiter, an engineer, a professor.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'question', 'visibility', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'question', 'slug'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'tours' }) } },
  },
  ...contentCollectionDefaults('tours', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', label: 'Who it is for, in their words', required: true, maxLength: 48, admin: { description: 'For example: I am hiring' } },
    tabs([
      {
        label: 'The way',
        fields: [
          { name: 'question', type: 'text', label: 'The question they come with', required: true, maxLength: 120, admin: { description: 'For example: Can he do the work, and can I check it?' } },
          { name: 'lede', type: 'textarea', label: 'What the tour does for them', maxLength: 320 },
          {
            name: 'stops',
            type: 'array',
            label: 'Stops',
            labels: { singular: 'Stop', plural: 'Stops' },
            minRows: 1,
            maxRows: 12,
            admin: { initCollapsed: true, description: 'Drag to change the order.', components: { RowLabel: '/admin/components/StopLabel#StopLabel' } },
            fields: [
              { name: 'address', type: 'text', label: 'The page', required: true, maxLength: 160, validate: (value: unknown) => validAddressOf(value), admin: { components: { Field: '/admin/components/StopField#StopField' } } },
              // Written by the field above, which knows the parts of the page.
              { name: 'part', type: 'text', maxLength: 90, validate: (value: unknown) => validPart(value), admin: { hidden: true } },
              { name: 'say', type: 'textarea', label: 'What to look at there, and why', required: true, maxLength: 260, admin: { description: 'One or two sentences. It stands beside the page while they look.' } },
              {
                type: 'row',
                fields: [
                  { name: 'title', type: 'text', label: 'Another name for this stop', maxLength: 60, admin: { description: 'Empty: the name of the page.' } },
                  { name: 'minutes', type: 'number', label: 'Minutes', min: 1, max: 15, defaultValue: 2 },
                ],
              },
              { name: 'short', type: 'checkbox', label: 'Also in the short way', defaultValue: false, admin: { description: 'For someone with three minutes.' } },
            ],
          },
        ],
      },
      {
        label: 'Where it ends',
        fields: [
          { name: 'ending', type: 'textarea', label: 'The last words', maxLength: 320 },
          { name: 'limits', type: 'textarea', label: 'What the tour does not show', maxLength: 320, admin: { description: 'Said openly at the end. It makes the rest believable.' } },
          { name: 'next', type: 'select', label: 'The next step', options: TOUR_ENDS.map(({ value, label }) => ({ value, label })), defaultValue: 'contact' },
        ],
      },
      { label: 'For yourself', description: 'Nothing here is ever public.', fields: internalFields },
    ]),
    ...sideFields,
    slugField(),
    orderField,
    ...moreSideFields,
  ],
}
