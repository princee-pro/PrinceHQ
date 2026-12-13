import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    { name: 'siteName', type: 'text', required: true },
    { name: 'description', type: 'textarea', admin: { description: 'Used for page metadata.' } },
    { name: 'footerNote', type: 'text' },
  ],
}
