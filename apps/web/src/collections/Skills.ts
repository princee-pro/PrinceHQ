import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { DISCIPLINES, SKILL_GROUPS, SKILL_KINDS } from '@/content/options'
import { readYear } from '@/content/skill-dates'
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
  ...contentCollectionDefaults('skills', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    { name: 'discipline', type: 'select', label: 'Field of work', required: true, options: DISCIPLINES },
    { name: 'groups', type: 'select', label: 'Its groups on the CV and the Skills page', hasMany: true, options: SKILL_GROUPS, admin: { description: 'One skill, stored once, may be in several.' } },
    {
      type: 'collapsible',
      label: 'When you first met it',
      admin: { description: 'Your own word, never worked out for you. Its page says it as yours, beside what the records say about studying it, using it at work and proving it. Leave it empty if you do not know.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'metYear', type: 'number', label: 'Year', validate: (value: number | null | undefined) => value === null || value === undefined || readYear(value) !== null || 'A year between 1990 and this one.' },
            {
              name: 'metUntil',
              type: 'number',
              label: 'Or until, for a stretch of years',
              validate: (value: number | null | undefined, { siblingData }: { siblingData: unknown }) => {
                if (value === null || value === undefined) return true
                const from = readYear((siblingData as { metYear?: unknown })?.metYear)
                return (readYear(value) !== null && from !== null && value > from) || 'A year after the first one.'
              },
            },
            { name: 'metAbout', type: 'checkbox', label: 'About then, I am not sure', defaultValue: true },
          ],
        },
        { name: 'metHow', type: 'text', label: 'Where or how', maxLength: 140, admin: { description: 'One line, if you want to: "A friend showed me", "In the school lab".' } },
        { name: 'metUnknown', type: 'checkbox', label: 'I do not remember when', admin: { description: 'An answer too: the Control Room stops asking, and visitors see nothing.' } },
      ],
    },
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
