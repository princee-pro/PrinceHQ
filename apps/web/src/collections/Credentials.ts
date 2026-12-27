import type { CollectionConfig } from 'payload'

import { whileOn } from '@/access'
import { editControls } from '@/admin/edit-view'
import { CREDENTIAL_KINDS, CREDENTIAL_STATUSES } from '@/content/options'
import { internalFields, moreSideFields, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Credentials: CollectionConfig = {
  slug: 'credentials',
  defaultSort: 'title',
  labels: { singular: 'Certificate', plural: 'Certificates' },
  admin: {
    description: 'Programmes, their courses, and single certificates.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'parent', 'completedOn', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'credentials' }) } },
  },
  // Shown in the archive, the record, the CV and search: revalidate the whole layout.
  ...contentCollectionDefaults('credentials', () => [...EVERY_PUBLIC_ROUTE, { path: '/' }, { path: '/experience' }]),
  fields: [
    { name: 'title', type: 'text', label: 'Name', required: true },
    tabs([
      {
        label: 'The certificate',
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'kind', type: 'select', label: 'What it is', required: true, defaultValue: 'single', options: CREDENTIAL_KINDS },
              // enumName: Payload would name this enum like the drafts field "_status" and collide.
              { name: 'status', type: 'select', label: 'How it stands', enumName: 'enum_credentials_record_status', required: true, defaultValue: 'in-progress', options: CREDENTIAL_STATUSES },
            ],
          },
          { name: 'parent', type: 'relationship', label: 'The programme it belongs to', relationTo: 'credentials', filterOptions: { kind: { equals: 'program' } }, admin: { condition: (data) => data?.kind === 'course' } },
          { name: 'issuer', type: 'relationship', label: 'Who gave it', relationTo: 'organizations' },
          { type: 'row', fields: [{ name: 'startedOn', type: 'date', label: 'Started', admin: { description: 'For a programme of several months.' } }, { name: 'completedOn', type: 'date', label: 'Completed' }] },
          { name: 'narrative', type: 'textarea', label: 'What it was, and what you did in it', admin: { description: 'Opens its page. Leave a blank line between paragraphs.' } },
          { name: 'syllabus', type: 'array', label: 'What it covered', labels: { singular: 'Topic', plural: 'What it covered' }, fields: [{ name: 'topic', type: 'text', required: true }] },
        ],
      },
      {
        label: 'The proof',
        description: 'So that a visitor can check it without asking you.',
        fields: [
          { name: 'verificationUrl', type: 'text', label: 'Where the issuer confirms it', admin: { description: 'The address of the issuer’s own page. Begins with https.' } },
          { name: 'certificateImage', type: 'upload', label: 'The certificate itself', relationTo: 'media', admin: { description: 'Shown while this record is public, and only if the picture is public too.' } },
          {
            name: 'credentialId',
            type: 'text',
            label: 'Its number',
            access: whileOn('publishCredentialId'),
          },
          { name: 'publishCredentialId', type: 'checkbox', label: 'Show the number on the site', defaultValue: false },
        ],
      },
      {
        label: 'Connections',
        fields: [
          { name: 'skills', type: 'relationship', label: 'Skills it taught', relationTo: 'skills', hasMany: true },
          { name: 'relatedProjects', type: 'relationship', label: 'Projects that use them', relationTo: 'projects', hasMany: true },
        ],
      },
      { label: 'For yourself', description: 'Nothing here is ever public.', fields: internalFields },
    ]),
    ...sideFields,
    { name: 'exhibit', type: 'checkbox', label: 'Give it a page of its own', defaultValue: false, admin: { position: 'sidebar', description: 'It needs an address.' } },
    { name: 'listInEducation', type: 'checkbox', label: 'List it under Education too', defaultValue: false, admin: { position: 'sidebar', description: 'It stays one record with one page.' } },
    slugField({ required: false }),
    ...moreSideFields,
  ],
}
