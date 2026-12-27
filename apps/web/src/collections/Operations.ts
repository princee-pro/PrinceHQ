import type { CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'

/**
 * The changes he made to many records at once (ADR-0044), each with what the
 * records said before, so that one press takes it back. Written only by
 * src/admin/many-store.ts, shown at /admin/many, never public.
 */
export const Operations: CollectionConfig = {
  slug: 'operations',
  labels: { singular: 'Change to many', plural: 'Changes to many' },
  defaultSort: '-createdAt',
  admin: { hidden: true, useAsTitle: 'says' },
  access: { read: isLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: 'says', type: 'text', required: true },
    { name: 'records', type: 'json', required: true },
    { name: 'undoneAt', type: 'date' },
  ],
}
