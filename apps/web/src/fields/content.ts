import type { Field, TextField } from 'payload'

import { fieldIsLoggedIn } from '@/access'
import { PERIOD_PRECISIONS } from '@/content/options'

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

// `required: false` is for collections that gained a slug after records
// existed (P2-01): unique when set, and a record without one simply has no
// detail page. The import command always requires a slug.
export function slugField({ required = true }: { required?: boolean } = {}): TextField {
  return {
    name: 'slug',
    type: 'text',
    required,
    unique: true,
    index: true,
    maxLength: 100,
    admin: { position: 'sidebar', description: 'Lower-case letters, digits and hyphens. Part of the public URL.' },
    validate: (value: string | null | undefined) => {
      if (!required && (value === null || value === undefined || value === '')) return true
      return typeof value === 'string' && SLUG_PATTERN.test(value) ? true : 'Use lower-case letters, digits and single hyphens.'
    },
  }
}

// A period (P2-01 section 2). An unnamed group: the fields are stored at the
// top level as startDate, endDate and periodPrecision, so the existing
// startDate and endDate columns of Experience and Education are kept as they
// are (no rename, no data loss). An empty end means "ongoing".
export function periodField(): Field {
  const monthPicker = { date: { pickerAppearance: 'monthOnly' as const, displayFormat: 'MMMM yyyy' } }
  return {
    type: 'group',
    label: 'Period',
    admin: { description: 'Leave the end empty while it is ongoing. Year precision shows years only.' },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'startDate', type: 'date', admin: monthPicker },
          { name: 'endDate', type: 'date', admin: monthPicker },
          { name: 'periodPrecision', type: 'select', defaultValue: 'month', options: PERIOD_PRECISIONS },
        ],
      },
    ],
  }
}
