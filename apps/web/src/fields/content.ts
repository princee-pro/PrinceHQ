import type { Field, FieldHook, TextField } from 'payload'

import { fieldIsLoggedIn } from '@/access'
import { deskField } from '@/admin/edit-view'
import { slugify } from '@/content/format'
import { PERIOD_PRECISIONS } from '@/content/options'

// Fields shared by every content collection (P1-01 task, section E).

export const visibilityField: Field = {
  name: 'visibility',
  label: 'Who can see it',
  type: 'select',
  required: true,
  defaultValue: 'private',
  index: true,
  options: [
    { label: 'Only you', value: 'private' },
    { label: 'Everyone', value: 'public' },
  ],
  admin: { position: 'sidebar', description: 'It takes effect when you publish.' },
}

export const verificationField: Field = {
  name: 'verification',
  label: 'Have you checked it against its source?',
  type: 'select',
  access: { read: fieldIsLoggedIn },
  required: true,
  defaultValue: 'unverified',
  options: [
    { label: 'Not yet', value: 'unverified' },
    { label: 'Yes', value: 'verified' },
  ],
  admin: { position: 'sidebar', description: 'For yourself. It is never shown.' },
}

// Internal fields: field-level access, so they are never readable anonymously
// (not through the REST API, and not through the Local API with overrideAccess: false).
const internalAccess = { read: fieldIsLoggedIn, create: fieldIsLoggedIn, update: fieldIsLoggedIn }

export const internalFields: Field[] = [
  {
    type: 'collapsible',
    label: 'Notes for yourself (never public)',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'sources',
        label: 'What supports it',
        type: 'textarea',
        access: internalAccess,
        admin: { description: 'The documents or files behind this record.' },
      },
      {
        name: 'internalNotes',
        label: 'Notes',
        type: 'textarea',
        access: internalAccess,
      },
    ],
  },
]

/** ADR-0020: the owner's own words for finding a record. Everything published is searchable without it. */
export const searchTermsField: Field = {
  name: 'searchTerms',
  label: 'Other words to find it by',
  type: 'text',
  maxLength: 300,
  admin: {
    position: 'sidebar',
    description: 'Separated by commas. The search already knows its title, its texts and its skills.',
  },
}

/** For what is true for a while (S20-E): Website health asks again after this many weeks without a change. */
export const remindField: Field = {
  name: 'remind',
  type: 'select',
  label: 'Ask me whether it is still true',
  options: [
    { label: 'Every five weeks', value: '5' },
    { label: 'Every three months', value: '13' },
    { label: 'Twice a year', value: '26' },
    { label: 'Once a year', value: '52' },
  ],
  admin: { position: 'sidebar', description: 'Website health asks when nothing was changed for that long. Visitors see nothing of it.' },
}

/** The column beside the form: the panel about the record, then who can see it. Kept outside the tabs, or Payload would not put it there. */
export const sideFields: Field[] = [deskField, visibilityField]
/** The rest of that column, after what belongs to the kind of record. */
export const moreSideFields: Field[] = [searchTermsField, verificationField]
export const contentFields: Field[] = [...sideFields, ...moreSideFields, ...internalFields]

/** Named parts of a long form. The names are for the reader; the database does not know them. */
export const tabs = (parts: { label: string; description?: string; fields: Field[] }[]): Field => ({ type: 'tabs', tabs: parts })

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const written = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
const nameOf = (data: Record<string, unknown> | null | undefined): string | null => [data?.title, data?.name].find(written) ?? null

/** An address that was left empty is made from the name, once: after that it is a real address, and changes only by hand. */
export const addressFromName: FieldHook = ({ value, data, originalDoc }) => {
  if (written(value)) return value.trim()
  const made = slugify(nameOf(data) ?? nameOf(originalDoc) ?? '').slice(0, 60).replace(/-+$/, '')
  return made === '' ? value : made
}

/** Empty is fine while there is a name to make it from. */
export const validAddress = (value: string | null | undefined, { data }: { data?: Record<string, unknown> }): string | true => {
  if (written(value)) return SLUG_PATTERN.test(value) ? true : 'Use lower-case letters, digits and single hyphens.'
  return nameOf(data) ? true : 'Write one, or give the record a name to make it from.'
}

// `required: false` is for collections that gained a slug after records
// existed (P2-01): unique when set, and a record without one simply has no
// detail page. The import command always requires a slug.
/** `taken`: addresses the site itself uses under the same path. */
export function slugField({ required = true, taken = [] }: { required?: boolean; taken?: string[] } = {}): TextField {
  return {
    name: 'slug',
    type: 'text',
    required,
    unique: true,
    index: true,
    maxLength: 100,
    label: 'Address',
    admin: {
      position: 'sidebar',
      description: `The last part of its address on the site: lower-case letters, digits and hyphens. ${required ? 'Empty: made from the name.' : 'Empty: it has no page of its own.'} Changing it later breaks links people saved.`,
    },
    ...(required ? { hooks: { beforeValidate: [addressFromName] } } : {}),
    validate: required
      ? (value: string | null | undefined, options: { data?: Record<string, unknown> }) =>
          written(value) && taken.includes(value) ? 'The site uses this address itself. Choose another one.' : validAddress(value, options)
      : (value: string | null | undefined) => (!written(value) || SLUG_PATTERN.test(value) ? true : 'Use lower-case letters, digits and single hyphens.'),
  }
}

// The position of a record within its section of the public site (P2-03):
// Education, Experience and Projects are ordered by this number. Lower numbers come first; records without one follow.
export const orderField: Field = {
  name: 'order',
  label: 'Place in the list',
  type: 'number',
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Lower numbers come first.',
  },
}

// A period (P2-01 section 2). An unnamed group: the fields are stored at the
// top level as startDate, endDate and periodPrecision, so the existing
// startDate and endDate columns of Experience and Education are kept as they
// are (no rename, no data loss). An empty end means "ongoing".
// ADR-0018: public for education and experience. A project's period stays
// private: a role's dates say nothing about a project's.
export function periodField(description = 'Shown on the public site. Leave the end empty for "present".', access?: TextField['access']): Field {
  const monthPicker = { date: { pickerAppearance: 'monthOnly' as const, displayFormat: 'MMMM yyyy' } }
  return {
    type: 'group',
    label: 'Period',
    admin: { description },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'startDate', type: 'date', label: 'From', access, admin: monthPicker },
          { name: 'endDate', type: 'date', label: 'Until', access, admin: monthPicker },
          { name: 'periodPrecision', type: 'select', label: 'How exactly', defaultValue: 'month', options: PERIOD_PRECISIONS },
        ],
      },
    ],
  }
}
