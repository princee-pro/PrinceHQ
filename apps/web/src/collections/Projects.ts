import type { CollectionConfig } from 'payload'

import { PROJECT_STATUSES, PROJECT_TIERS } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'

import { contentCollectionDefaults } from './shared'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'tier', 'status', 'visibility', '_status'] },
  ...contentCollectionDefaults((doc) => [
    { path: '/' },
    ...(typeof doc.slug === 'string' && doc.slug !== '' ? [{ path: `/work/${doc.slug}` }] : []),
  ]),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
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
    { name: 'summary', type: 'textarea' },
    { name: 'body', type: 'richText' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true },
    { name: 'organizations', type: 'relationship', relationTo: 'organizations', hasMany: true },
    ...contentFields,
  ],
}
