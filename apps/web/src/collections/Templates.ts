import { APIError, type CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'
import { readParts } from '@/content/parts'

/**
 * Parts he wants to use again (ADR-0040): one part, or all parts of a page.
 * Never public, and no page depends on one: what is taken from a template is
 * a copy, so changing or deleting a template changes no page.
 */
export const Templates: CollectionConfig = {
  slug: 'templates',
  labels: { singular: 'Template', plural: 'Templates' },
  defaultSort: 'name',
  admin: {
    description: 'Parts of a page that you keep to use again. Save one from the form of any page: “Keep as a template”.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'note', 'updatedAt'],
  },
  access: { read: isLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data || data.parts === undefined) return data
        const parts = readParts(data.parts)
        if (parts.length === 0) throw new APIError('A template needs at least one part of a page.', 400, null, true)
        return { ...data, parts }
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true, maxLength: 80 },
    { name: 'note', type: 'textarea', label: 'What it is for', maxLength: 240 },
    { name: 'parts', type: 'json', label: 'Its parts', required: true, admin: { components: { Field: '/admin/components/Parts#TemplateParts' } } },
  ],
}
