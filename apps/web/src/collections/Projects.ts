import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { blocksField } from '@/blocks/exhibit-blocks'
import { DISCIPLINES, GALLERIES, LAB_STATUSES, LINK_KINDS, PROJECT_STATUSES, PROJECT_TIERS } from '@/content/options'
import { contentFields, orderField, periodField, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    group: ADMIN_GROUP.exhibits,
    description: 'Flagships, cabinets and experiments. Feeds /work, /collections, /laboratory, the Record and search.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'gallery', 'status', 'order', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('projects')] } },
  },
  // A project appears in several wings (galleries, record, archive, search),
  // so the whole public layout is revalidated, plus its own exhibit page.
  ...contentCollectionDefaults((doc) => [
    ...EVERY_PUBLIC_ROUTE,
    { path: '/' },
    ...(typeof doc.slug === 'string' && doc.slug !== '' ? [{ path: `/work/${doc.slug}` }] : []),
  ]),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    orderField,
    {
      name: 'gallery',
      type: 'select',
      required: true,
      defaultValue: 'collection',
      index: true,
      options: GALLERIES,
      admin: { position: 'sidebar', description: 'Where the project hangs in the museum.' },
    },
    {
      name: 'labStatus',
      type: 'select',
      options: LAB_STATUSES,
      admin: { position: 'sidebar', condition: (data) => data?.gallery === 'laboratory' },
    },
    { name: 'tier', type: 'select', required: true, defaultValue: 'standard', options: PROJECT_TIERS },
    // enumName: Payload would name this enum like the drafts field "_status" and collide.
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_projects_record_status',
      required: true,
      defaultValue: 'concept',
      options: PROJECT_STATUSES,
    },
    { name: 'discipline', type: 'select', hasMany: true, options: DISCIPLINES },
    { name: 'role', type: 'text', admin: { description: "The owner's role in the project." } },
    periodField(),
    { name: 'summary', type: 'textarea' },
    // S2: the homepage's words for the project.
    {
      name: 'tagline',
      type: 'text',
      maxLength: 90,
      admin: { description: 'One line for "On my desk now" on the homepage, at most 90 characters.' },
    },
    {
      name: 'stateNote',
      type: 'text',
      admin: { description: 'Where the project stands, in plain words: for example "Paused for a hardware upgrade".' },
    },
    {
      name: 'headline',
      type: 'text',
      admin: { description: 'The headline of its band on the homepage (AXIIS and FXIL): for example "AXIIS asks before it acts."' },
    },
    { name: 'body', type: 'richText' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true },
    {
      name: 'stack',
      type: 'relationship',
      relationTo: 'skills',
      hasMany: true,
      admin: { description: 'Technologies used. "Skills" holds the capabilities the project evidences.' },
    },
    { name: 'organizations', type: 'relationship', relationTo: 'organizations', hasMany: true },
    {
      name: 'links',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'kind', type: 'select', required: true, defaultValue: 'documentation', options: LINK_KINDS },
      ],
    },
    blocksField(),
    ...contentFields,
  ],
}
