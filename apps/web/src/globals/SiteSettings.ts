import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { SENTENCE_MOST, TITLE_MOST } from '@/content/shares'
import { validAddressOf } from '@/content/tours'
import { deskField, editControls } from '@/admin/edit-view'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'site-settings' }) } },
    description: 'The name of the site, and what search engines and shared links say about it.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    { name: 'siteName', type: 'text', label: 'Name of the site', required: true },
    {
      name: 'ownerName',
      label: 'Who owns it',
      type: 'text',
      admin: { description: 'In the footer: © the year, this name, all rights reserved.' },
    },
    { name: 'description', type: 'textarea', label: 'What it is, in two sentences', admin: { description: 'What a search engine or a shared link shows.' } },
    { name: 'footerNote', type: 'text', label: 'A line in the footer' },
    {
      name: 'shares',
      type: 'array',
      label: 'Other words for a shared link',
      labels: { singular: 'Page', plural: 'Pages' },
      admin: { description: 'Easier under Site, Shared links: there you see what the link looks like while you write.', initCollapsed: true },
      validate: (rows: unknown) => {
        const addresses = Array.isArray(rows) ? (rows as { address?: string }[]).map(({ address }) => address) : []
        return new Set(addresses).size === addresses.length || 'Each page can be here once.'
      },
      fields: [
        { name: 'address', type: 'text', label: 'The page', required: true, validate: validAddressOf },
        { name: 'title', type: 'text', label: 'Title in a message', maxLength: TITLE_MOST },
        { name: 'sentence', type: 'textarea', label: 'Sentence', maxLength: SENTENCE_MOST },
      ],
    },
  ],
}
