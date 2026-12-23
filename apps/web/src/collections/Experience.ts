import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { blocksField } from '@/blocks/exhibit-blocks'
import { ENGAGEMENT_TYPES, WORK_MODES } from '@/content/options'
import { contentFields, orderField, periodField, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Experience: CollectionConfig = {
  slug: 'experience',
  labels: { singular: 'Experience', plural: 'Experience' },
  admin: {
    group: ADMIN_GROUP.record,
    description: 'Practice: roles and engagements. Feeds the Record, its entry pages and the CV, ordered by "order", with their dates.',
    useAsTitle: 'role',
    defaultColumns: ['role', 'organization', 'engagementType', 'order', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('experience')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'role', type: 'text', required: true },
    slugField({ required: false }),
    orderField,
    {
      name: 'engagementType',
      type: 'select',
      options: ENGAGEMENT_TYPES,
      // The combined value stays valid for older records, but is no longer offered.
      filterOptions: ({ options, siblingData }) =>
        options.filter((option) => {
          const value = typeof option === 'string' ? option : option.value
          return value !== 'contract-freelance' || value === (siblingData as { engagementType?: unknown } | undefined)?.engagementType
        }),
    },
    { name: 'organization', type: 'relationship', relationTo: 'organizations' },
    {
      name: 'organizationConfidential',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: "Hide the organization's name on the public site." },
    },
    { name: 'orgUrl', type: 'text', admin: { description: "The organisation's public website (https)." } },
    {
      name: 'orgLogo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: "Only where the company's brand rules allow it. Otherwise a monogram is shown." },
    },
    periodField(),
    { name: 'location', type: 'text', admin: { description: 'City level at most.' } },
    { name: 'mode', type: 'select', options: WORK_MODES },
    {
      name: 'titles',
      type: 'array',
      admin: { description: 'Titles held, in order.' },
      fields: [{ name: 'title', type: 'text', required: true }],
    },
    { name: 'summary', type: 'textarea' },
    { name: 'methods', type: 'array', fields: [{ name: 'method', type: 'text', required: true }] },
    { name: 'stack', type: 'relationship', relationTo: 'skills', hasMany: true },
    {
      type: 'collapsible',
      label: 'Connected to',
      admin: { description: 'The projects, education and credentials this role leads to. Links on its page.' },
      fields: [
        { name: 'relatedProjects', type: 'relationship', relationTo: 'projects', hasMany: true },
        { name: 'relatedEducation', type: 'relationship', relationTo: 'education', hasMany: true },
        { name: 'relatedCredentials', type: 'relationship', relationTo: 'credentials', hasMany: true },
      ],
    },
    blocksField('The case study, block by block.'),
    {
      name: 'confidentiality',
      type: 'textarea',
      admin: { description: 'Optional public note shown under the case study.' },
    },
    { name: 'referencesOnRequest', type: 'checkbox', defaultValue: false },
    ...contentFields,
  ],
}
