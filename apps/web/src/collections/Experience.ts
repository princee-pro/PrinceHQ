import type { CollectionConfig, FieldAccess } from 'payload'

import { editControls } from '@/admin/edit-view'
import { blocksField } from '@/blocks/exhibit-blocks'
import { ENGAGEMENT_TYPES, WORK_MODES } from '@/content/options'
import { internalFields, moreSideFields, orderField, periodField, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

/** A name he keeps to himself cannot be read from outside, whichever way it is asked for. Asked for without its switch, it is kept too. */
const unlessConfidential: { read: FieldAccess } = { read: ({ req, doc }) => Boolean(req.user) || doc?.organizationConfidential === false }

export const Experience: CollectionConfig = {
  slug: 'experience',
  defaultSort: 'order',
  labels: { singular: 'Role', plural: 'Experience' },
  admin: {
    description: 'Your roles, one record each. They fill the Experience page and the CV.',
    useAsTitle: 'role',
    defaultColumns: ['role', 'organization', 'startDate', 'endDate', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'experience' }) } },
  },
  ...contentCollectionDefaults('experience', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'role', type: 'text', label: 'Your title', required: true },
    tabs([
      {
        label: 'The role',
        fields: [
          { name: 'organization', type: 'relationship', label: 'Organisation', relationTo: 'organizations', access: unlessConfidential },
          { name: 'organizationConfidential', type: 'checkbox', label: 'Keep the name of the organisation to myself', defaultValue: false },
          periodField(),
          {
            type: 'row',
            fields: [
              {
                name: 'engagementType',
                type: 'select',
                label: 'Kind of contract',
                options: ENGAGEMENT_TYPES,
                // The combined value stays valid for older records, but is no longer offered.
                filterOptions: ({ options, siblingData }) =>
                  options.filter((option) => {
                    const value = typeof option === 'string' ? option : option.value
                    return value !== 'contract-freelance' || value === (siblingData as { engagementType?: unknown } | undefined)?.engagementType
                  }),
              },
              { name: 'mode', type: 'select', label: 'Where you worked from', options: WORK_MODES },
              { name: 'location', type: 'text', label: 'Place', admin: { description: 'A city at most.' } },
            ],
          },
          { name: 'summary', type: 'textarea', label: 'In two sentences', admin: { description: 'What lists, the search and the CV show.' } },
          { name: 'titles', type: 'array', label: 'Titles you held', labels: { singular: 'Title', plural: 'Titles you held' }, admin: { description: 'In order, when there was more than one.' }, fields: [{ name: 'title', type: 'text', required: true }] },
        ],
      },
      {
        label: 'What you did',
        fields: [
          blocksField('The story of the role, part by part.'),
          { name: 'methods', type: 'array', label: 'Methods', labels: { singular: 'Method', plural: 'Methods' }, fields: [{ name: 'method', type: 'text', required: true }] },
          { name: 'stack', type: 'relationship', label: 'Skills and tools', relationTo: 'skills', hasMany: true },
          { name: 'confidentiality', type: 'textarea', label: 'A note on what you cannot tell', admin: { description: 'Public. Shown under the story.' } },
          { name: 'referencesOnRequest', type: 'checkbox', label: 'Offer references on request', defaultValue: false },
        ],
      },
      {
        label: 'Connections',
        description: 'What a visitor can follow from this role.',
        fields: [
          { name: 'relatedProjects', type: 'relationship', label: 'Projects', relationTo: 'projects', hasMany: true },
          { name: 'relatedEducation', type: 'relationship', label: 'Schools', relationTo: 'education', hasMany: true },
          { name: 'relatedCredentials', type: 'relationship', label: 'Certificates', relationTo: 'credentials', hasMany: true },
          { name: 'orgUrl', type: 'text', label: 'The website of the organisation', admin: { description: 'Begins with https.' }, access: unlessConfidential },
          { name: 'orgLogo', type: 'upload', label: 'Its logo', relationTo: 'media', admin: { description: 'Only where its brand rules allow it. Otherwise the site shows a letter.' }, access: unlessConfidential },
        ],
      },
      { label: 'For yourself', description: 'Nothing here is ever public.', fields: internalFields },
    ]),
    ...sideFields,
    slugField({ required: false }),
    orderField,
    ...moreSideFields,
  ],
}
