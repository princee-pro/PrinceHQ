import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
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
  hooks: { afterChange: [thinGlobalVersions, revalidateGlobalAfterChange] },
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
  ],
}
