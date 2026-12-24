import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { EDUCATION_LEVELS, EDUCATION_STATUSES, PERIOD_PRECISIONS } from '@/content/options'
import { contentFields, orderField, periodField, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Education: CollectionConfig = {
  slug: 'education',
  labels: { singular: 'Education', plural: 'Education' },
  admin: {
    group: ADMIN_GROUP.record,
    description: 'Formation: schools and degrees. Feeds /education, the Record and the CV, ordered by "order", with their dates.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'level', 'status', 'order', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('education')] } },
  },
  ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField({ required: false }),
    orderField,
    { name: 'level', type: 'select', options: EDUCATION_LEVELS },
    { name: 'programme', type: 'text' },
    { name: 'faculty', type: 'text' },
    { name: 'institution', type: 'relationship', relationTo: 'organizations' },
    // enumName: Payload would name this enum like the drafts field "_status" and collide.
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_education_record_status',
      required: true,
      defaultValue: 'in-progress',
      options: EDUCATION_STATUSES,
    },
    periodField(),
    {
      type: 'row',
      fields: [
        {
          name: 'endPrecision',
          type: 'select',
          options: PERIOD_PRECISIONS,
          admin: { description: 'How exactly you know the end, when it differs from the start: for example only the year.' },
        },
        {
          name: 'endUnknown',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'It ended, but the date is not settled yet. The site then shows only when it began. Write what is uncertain under Internal.' },
        },
        {
          name: 'showOnCv',
          type: 'checkbox',
          defaultValue: true,
          admin: { description: 'List it on the CV page too. The CV is a selection; the site is the whole story.' },
        },
      ],
    },
    {
      name: 'overview',
      type: 'textarea',
      admin: { description: 'What this education is about, in a few sentences. Opens its page. Leave a blank line between paragraphs.' },
    },
    {
      name: 'modules',
      type: 'array',
      admin: { description: 'The subjects studied. A subject with a summary or topics gets a page of its own.' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'summary', type: 'textarea', admin: { description: 'What you studied in this subject and why it matters to your work.' } },
        { name: 'topics', type: 'array', fields: [{ name: 'topic', type: 'text', required: true }] },
        {
          name: 'skills',
          type: 'relationship',
          relationTo: 'skills',
          hasMany: true,
          admin: { description: 'The skills this subject taught. Links the subject to those skills’ pages.' },
        },
        {
          name: 'projects',
          type: 'relationship',
          relationTo: 'projects',
          hasMany: true,
          admin: { description: 'Your own projects that apply this subject. They are shown as related independent work, never as coursework.' },
        },
      ],
    },
    {
      name: 'roles',
      type: 'array',
      admin: { description: 'For example: class representative.' },
      fields: [{ name: 'role', type: 'text', required: true }],
    },
    ...contentFields,
  ],
}
