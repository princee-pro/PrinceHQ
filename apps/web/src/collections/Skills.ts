import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { DISCIPLINES, SKILL_GROUPS, SKILL_KINDS } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// No percentages or proficiency levels: skills link to evidence instead.
export const Skills: CollectionConfig = {
  slug: 'skills',
  admin: {
    group: ADMIN_GROUP.record,
    description: 'Skills and tools. Feeds "Skills and tools" on /about, the CV and the stack lines of exhibits.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'discipline', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('skills')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField(),
    { name: 'discipline', type: 'select', required: true, options: DISCIPLINES },
    {
      name: 'groups',
      type: 'select',
      hasMany: true,
      options: SKILL_GROUPS,
      admin: { description: 'The groups of the CV it is listed under. One skill, stored once, may be in several.' },
    },
    { name: 'order', type: 'number', admin: { position: 'sidebar', description: 'Position within its groups. Lower numbers come first.' } },
    {
      name: 'kind',
      type: 'select',
      // Not required: a record without a kind reads as a skill everywhere.
      defaultValue: 'skill',
      options: SKILL_KINDS,
      admin: { position: 'sidebar', description: 'A tool is a technology or product; /about lists tools separately.' },
    },
    ...contentFields,
  ],
}
