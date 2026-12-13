import type { CollectionConfig } from 'payload'

import { CREDENTIAL_KINDS, CREDENTIAL_STATUSES } from '@/content/options'
import { contentFields } from '@/fields/content'

import { contentCollectionDefaults } from './shared'

export const Credentials: CollectionConfig = {
  slug: 'credentials',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'kind', 'status', 'visibility', '_status'] },
  ...contentCollectionDefaults(() => [{ path: '/' }, { path: '/record' }]),
  fields: [
    { name: 'title', type: 'text', required: true },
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
    { name: 'verificationUrl', type: 'text' },
    ...contentFields,
  ],
}
