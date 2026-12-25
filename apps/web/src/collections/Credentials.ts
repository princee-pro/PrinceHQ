import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { CREDENTIAL_KINDS, CREDENTIAL_STATUSES } from '@/content/options'
import { contentFields, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Credentials: CollectionConfig = {
  slug: 'credentials',
  labels: { singular: 'Certificate', plural: 'Certificates' },
  admin: {
    group: ADMIN_GROUP.record,
    description: 'Programmes, courses and single credentials. Feeds the Archive, the Record and the CV, with completion dates.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'status', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('credentials')] } },
  },
  // Shown in the archive, the record, the CV and search: revalidate the whole layout.
  ...contentCollectionDefaults(() => [...EVERY_PUBLIC_ROUTE, { path: '/' }, { path: '/experience' }]),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField({ required: false }),
    { name: 'kind', type: 'select', required: true, defaultValue: 'single', options: CREDENTIAL_KINDS },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'credentials',
      filterOptions: { kind: { equals: 'program' } },
      admin: {
        description: 'The program this course belongs to.',
        condition: (data) => data?.kind === 'course',
      },
    },
    { name: 'issuer', type: 'relationship', relationTo: 'organizations' },
    // enumName: Payload would name this enum like the drafts field "_status" and collide.
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_credentials_record_status',
      required: true,
      defaultValue: 'in-progress',
      options: CREDENTIAL_STATUSES,
    },
    {
      type: 'row',
      fields: [
        { name: 'startedOn', type: 'date', admin: { description: 'For a programme that ran over several months.' } },
        { name: 'completedOn', type: 'date' },
      ],
    },
    {
      name: 'narrative',
      type: 'textarea',
      admin: { description: 'What the programme was and what you did in it. Opens its page. Leave a blank line between paragraphs.' },
    },
    {
      name: 'listInEducation',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Also list this programme under Education. It stays one record with one page.' },
    },
    {
      name: 'credentialId',
      type: 'text',
      access: {
        // Readable anonymously only when the owner chose to publish it.
        read: ({ req, doc }) => Boolean(req.user) || doc?.publishCredentialId === true,
      },
    },
    {
      name: 'publishCredentialId',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Show the credential ID on the public site.' },
    },
    // The task's "verifyUrl": this P1-01 field already holds the verification
    // link, so it is reused rather than duplicated.
    { name: 'verificationUrl', type: 'text', admin: { description: "The issuer's verification page (https)." } },
    // S2: the owner approved publishing the certificates live.
    {
      name: 'certificateImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          "The certificate itself. Shown on this credential's page, and as a thumbnail on its programme's page, only while this credential is published and public, and only if the image is public.",
      },
    },
    {
      name: 'exhibit',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Give this credential its own exhibit page in the archive (needs a slug).' },
    },
    { name: 'syllabus', type: 'array', fields: [{ name: 'topic', type: 'text', required: true }] },
    { name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true },
    { name: 'relatedProjects', type: 'relationship', relationTo: 'projects', hasMany: true },
    ...contentFields,
  ],
}
