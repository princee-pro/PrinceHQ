import type { CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'

/**
 * What visitors could read, and from when to when (ADR-0048). One entry for
 * each change of what is public: the hook in src/hooks/chronicle.ts writes it
 * together with the change itself. Never public: something that was taken from
 * the site must not come back because its past is kept. Nobody can change an
 * entry, and he can forget one.
 */
export const Chronicle: CollectionConfig = {
  slug: 'chronicle',
  labels: { singular: 'Past version', plural: 'What was public' },
  defaultSort: '-at',
  admin: { hidden: true, useAsTitle: 'title' },
  access: { read: isLoggedIn, create: () => false, update: () => false, delete: isLoggedIn },
  indexes: [{ fields: ['record', 'at'] }],
  fields: [
    // "projects:4", or "global:home".
    { name: 'record', type: 'text', required: true },
    { name: 'title', type: 'text', required: true },
    { name: 'what', type: 'select', required: true, options: ['shown', 'changed', 'withdrawn'].map((value) => ({ label: value, value })) },
    { name: 'at', type: 'date', required: true, index: true },
    // What it said then. Empty for the moment it was withdrawn.
    { name: 'said', type: 'json' },
  ],
}
