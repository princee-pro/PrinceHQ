import type { CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { EDUCATION_LEVELS, EDUCATION_STATUSES, PERIOD_PRECISIONS } from '@/content/options'
import { internalFields, moreSideFields, orderField, periodField, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Education: CollectionConfig = {
  slug: 'education',
  defaultSort: 'order',
  labels: { singular: 'School', plural: 'Education' },
  admin: {
    description: 'Your schools, with their subjects. They fill the Education page and the CV.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'institution', 'startDate', 'endDate', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'education' }) } },
  },
  ...contentCollectionDefaults('education', () => EVERY_PUBLIC_ROUTE),
  fields: [
    { name: 'title', type: 'text', label: 'What you studied', required: true },
    tabs([
      {
        label: 'The school',
        fields: [
          { name: 'institution', type: 'relationship', label: 'School', relationTo: 'organizations' },
          {
            type: 'row',
            fields: [
              { name: 'level', type: 'select', options: EDUCATION_LEVELS },
              // enumName: Payload would name this enum like the drafts field "_status" and collide.
              { name: 'status', type: 'select', label: 'How it stands', enumName: 'enum_education_record_status', required: true, defaultValue: 'in-progress', options: EDUCATION_STATUSES },
            ],
          },
          { type: 'row', fields: [{ name: 'programme', type: 'text' }, { name: 'faculty', type: 'text' }] },
          periodField(),
          {
            type: 'row',
            fields: [
              { name: 'endPrecision', type: 'select', label: 'How exactly you know the end', options: PERIOD_PRECISIONS, admin: { description: 'When it differs from the start: for example only the year.' } },
              { name: 'endUnknown', type: 'checkbox', label: 'It ended, and the date is not settled', defaultValue: false, admin: { description: 'The site then shows only when it began.' } },
            ],
          },
          { name: 'overview', type: 'textarea', label: 'What it is about', admin: { description: 'A few sentences. Opens its page. Leave a blank line between paragraphs.' } },
          { name: 'showOnCv', type: 'checkbox', label: 'List it on the CV', defaultValue: true, admin: { description: 'The CV is a selection; the site is the whole story.' } },
        ],
      },
      {
        label: 'Subjects',
        fields: [
          {
            name: 'modules',
            type: 'array',
            label: 'Subjects',
            labels: { singular: 'Subject', plural: 'Subjects' },
            admin: { description: 'A subject with a summary or topics gets a page of its own.' },
            fields: [
              { name: 'name', type: 'text', required: true },
              { name: 'summary', type: 'textarea', label: 'What you studied, and why it matters to your work' },
              { name: 'topics', type: 'array', label: 'Topics', labels: { singular: 'Topic', plural: 'Topics' }, fields: [{ name: 'topic', type: 'text', required: true }] },
              { name: 'skills', type: 'relationship', label: 'Skills it taught', relationTo: 'skills', hasMany: true },
              { name: 'projects', type: 'relationship', label: 'Your own projects that apply it', relationTo: 'projects', hasMany: true, admin: { description: 'Shown as related independent work, never as coursework.' } },
            ],
          },
          { name: 'roles', type: 'array', label: 'Your part in the school', labels: { singular: 'Part', plural: 'Your part in the school' }, admin: { description: 'For example: class representative.' }, fields: [{ name: 'role', type: 'text', required: true }] },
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
