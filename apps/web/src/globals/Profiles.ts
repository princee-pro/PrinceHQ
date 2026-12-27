import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { PROFILE_PLACEMENTS } from '@/content/options'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// Public profiles (P2-01 section 10). Rendered as small-caps typographic
// labels, with no brand logos. An entry with an empty URL never renders.
export const Profiles: GlobalConfig = {
  slug: 'profiles',
  label: 'Public profiles',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'profiles' }) } },
    description: 'Your profiles elsewhere, and where on the site each one is linked.',
  },
  // The Profile global already generates the "Profile" interface.
  typescript: { interface: 'PublicProfiles' },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    {
      name: 'entries',
      type: 'array',
      label: 'Profiles',
      labels: { singular: 'Profile', plural: 'Profiles' },
      fields: [
        { name: 'network', type: 'text', required: true, admin: { description: 'For example: GitHub.' } },
        { name: 'url', type: 'text', label: 'Address', admin: { description: 'Begins with https. Empty: it is not shown.' } },
        { name: 'placements', type: 'select', label: 'Where it is linked', hasMany: true, options: PROFILE_PLACEMENTS },
        { name: 'order', type: 'number', label: 'Place in the list', defaultValue: 0 },
      ],
    },
  ],
}
