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

/** ADR-0020: the owner's own words for finding a record. Everything published is searchable without it. */
export const searchTermsField: Field = {
  name: 'searchTerms',
  type: 'text',
  maxLength: 300,
  admin: {
    position: 'sidebar',
    description: 'Optional. Other words someone may type to find this, separated by commas. The search already knows its title, summary and skills.',
  },
}

export const contentFields: Field[] = [visibilityField, verificationField, searchTermsField, ...internalFields]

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

// The position of a record within its section of the public site (P2-03):
// Education, Experience and Projects are ordered by this number. Lower numbers come first; records without one follow.
export const orderField: Field = {
  name: 'order',
  type: 'number',
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Position within its section on the public site. Lower numbers come first.',
  },
}

// A period (P2-01 section 2). An unnamed group: the fields are stored at the
// top level as startDate, endDate and periodPrecision, so the existing
// startDate and endDate columns of Experience and Education are kept as they
// are (no rename, no data loss). An empty end means "ongoing".
// ADR-0018: public for education and experience. A project's period stays
// private: a role's dates say nothing about a project's.
export function periodField(description = 'Shown on the public site. Leave the end empty for "present".'): Field {
  const monthPicker = { date: { pickerAppearance: 'monthOnly' as const, displayFormat: 'MMMM yyyy' } }
  return {
    type: 'group',
    label: 'Period',
    admin: { description },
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
