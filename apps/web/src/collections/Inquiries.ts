import type { CollectionConfig } from 'payload'

import { fieldIsLoggedIn, isLoggedIn } from '@/access'
import { INQUIRY_TYPES } from '@/content/options'

// Messages from the Correspondence form (P2-01 section 1). Private: never
// publicly readable, and nobody creates them through the REST API. The only
// writer is the form's server action (src/server/correspondence), which uses
// the Local API after its honeypot and rate-limit checks. No drafts and no
// visibility: an inquiry is never content. Nothing about the sender's
// connection (IP address, user agent) is stored.
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  defaultSort: '-createdAt',
  labels: { singular: 'Message', plural: 'Messages' },
  admin: {
    description: 'What visitors wrote through the contact page. Never shown on the site.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'inquiryType', 'handled', 'createdAt'],
  },
  access: {
    read: isLoggedIn,
    create: () => false,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 200 },
    { name: 'email', type: 'email', required: true },
    { name: 'organisation', type: 'text', maxLength: 200 },
    { name: 'inquiryType', type: 'select', label: 'About', required: true, defaultValue: 'other', options: INQUIRY_TYPES },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000 },
    // P2-03: the owner marks an inquiry as handled. Owner-only: the form's
    // server action never sets it, and no anonymous request can read it.
    {
      name: 'handled',
      type: 'checkbox',
      label: 'Answered',
      defaultValue: false,
      index: true,
      access: { read: fieldIsLoggedIn, create: fieldIsLoggedIn, update: fieldIsLoggedIn },
      admin: { position: 'sidebar', description: 'The overview counts the rest.' },
    },
  ],
}
