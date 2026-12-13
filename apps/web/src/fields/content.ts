import type { Field, TextField } from 'payload'

import { fieldIsLoggedIn } from '@/access'

// Fields shared by every content collection (P1-01 task, section E).

export const visibilityField: Field = {
  name: 'visibility',
  type: 'select',
  required: true,
  defaultValue: 'private',
  index: true,
  options: [
    { label: 'Private', value: 'private' },
    { label: 'Public', value: 'public' },
  ],
  admin: {
    position: 'sidebar',
    description: 'Only published and public records ever reach the public site.',
  },
}

export const verificationField: Field = {
  name: 'verification',
  type: 'select',
  required: true,
  defaultValue: 'unverified',
  options: [
    { label: 'Unverified', value: 'unverified' },
    { label: 'Verified', value: 'verified' },
  ],
  admin: { position: 'sidebar' },
}

// Internal fields: field-level access, so they are never readable anonymously
// (not through the REST API, and not through the Local API with overrideAccess: false).
const internalAccess = { read: fieldIsLoggedIn, create: fieldIsLoggedIn, update: fieldIsLoggedIn }

export const internalFields: Field[] = [
  {
    type: 'collapsible',
    label: 'Internal (never public)',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'sources',
        type: 'textarea',
        access: internalAccess,
        admin: { description: 'Which owner resources support this record.' },
      },
      {
        name: 'internalNotes',
        type: 'textarea',
        access: internalAccess,
      },
    ],
  },
]

export const contentFields: Field[] = [visibilityField, verificationField, ...internalFields]

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function slugField(): TextField {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    maxLength: 100,
    admin: { position: 'sidebar', description: 'Lower-case letters, digits and hyphens. Part of the public URL.' },
    validate: (value: string | null | undefined) =>
      typeof value === 'string' && SLUG_PATTERN.test(value) ? true : 'Use lower-case letters, digits and single hyphens.',
  }
}
