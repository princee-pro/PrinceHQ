import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
import { PROFILE_PLACEMENTS } from '@/content/options'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

// Public profiles (P2-01 section 10). Rendered as small-caps typographic
// labels, with no brand logos. An entry with an empty URL never renders.
export const Profiles: GlobalConfig = {
  slug: 'profiles',
  label: 'Public profiles',
  admin: {
    group: ADMIN_GROUP.correspondence,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('profiles')] } },
    description: 'Links to public profiles. Feeds the header, the footer, Correspondence and the CV.',
  },
  // The Profile global already generates the "Profile" interface.
  typescript: { interface: 'PublicProfiles' },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    {
      name: 'entries',
      type: 'array',
      fields: [
        { name: 'network', type: 'text', required: true, admin: { description: 'For example: GitHub.' } },
        { name: 'url', type: 'text', admin: { description: 'https:// URL. Leave empty to hide the entry.' } },
        { name: 'placements', type: 'select', hasMany: true, options: PROFILE_PLACEMENTS },
        { name: 'order', type: 'number', defaultValue: 0 },
      ],
    },
  ],
}
