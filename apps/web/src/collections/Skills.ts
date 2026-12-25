import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { DISCIPLINES, SKILL_GROUPS, SKILL_KINDS } from '@/content/options'
import { internalFields, moreSideFields, sideFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

// No percentages or proficiency levels: skills link to evidence instead.
export const Skills: CollectionConfig = {
  slug: 'skills',
  labels: { singular: 'Skill', plural: 'Skills' },
  defaultSort: 'name',
  admin: {
    description: 'Skills and tools. Each one is shown next to what proves it, never with a percentage.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'groups', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'skills' }) } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    { name: 'discipline', type: 'select', label: 'Field of work', required: true, options: DISCIPLINES },
    { name: 'groups', type: 'select', label: 'Its groups on the CV and the Skills page', hasMany: true, options: SKILL_GROUPS, admin: { description: 'One skill, stored once, may be in several.' } },
    ...sideFields,
    {
      name: 'kind',
      type: 'select',
      label: 'Skill or tool',
      // Not required: a record without a kind reads as a skill everywhere.
      defaultValue: 'skill',
      options: SKILL_KINDS,
      admin: { position: 'sidebar', description: 'A tool is a technology or a product.' },
    },
    slugField(),
    { name: 'order', type: 'number', label: 'Place in its groups', admin: { position: 'sidebar', description: 'Lower numbers come first.' } },
    ...moreSideFields,
    ...internalFields,
  ],
}
