import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: {
    group: ADMIN_GROUP.museum,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('site-settings')] } },
    description: 'The site name, owner line, description and footer note. Feeds the header, the footer and page metadata.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    { name: 'siteName', type: 'text', required: true },
    {
      name: 'ownerName',
      type: 'text',
      admin: { description: 'Used in the footer: "© <year> <owner name>. All rights reserved."' },
    },
    { name: 'description', type: 'textarea', admin: { description: 'Used for page metadata.' } },
    { name: 'footerNote', type: 'text' },
  ],
}
