import type { CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'
import { INQUIRY_TYPES } from '@/content/options'

// Messages from the Correspondence form (P2-01 section 1). Private: never
// publicly readable, and nobody creates them through the REST API. The only
// writer is the form's server action (src/server/correspondence), which uses
// the Local API after its honeypot and rate-limit checks. No drafts and no
// visibility: an inquiry is never content. Nothing about the sender's
// connection (IP address, user agent) is stored.
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'inquiryType', 'createdAt'] },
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
    { name: 'inquiryType', type: 'select', required: true, defaultValue: 'other', options: INQUIRY_TYPES },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000 },
  ],
}
