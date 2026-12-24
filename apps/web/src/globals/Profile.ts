import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
import { internalFields, verificationField } from '@/fields/content'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

export const Profile: GlobalConfig = {
  slug: 'profile',
  admin: {
    group: ADMIN_GROUP.museum,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('profile')] } },
    description: "The owner's name, positioning line, Now line and location. Feeds the Atrium, the CV and the About room.",
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'title',
      type: 'text',
      maxLength: 80,
      admin: { description: 'Your professional title, for the role line of the homepage hero: for example "AI systems and software engineer".' },
    },
    { name: 'positioningLine', type: 'text' },
    { name: 'nowLine', type: 'text', admin: { description: 'The "Now" line on the home page.' } },
    { name: 'location', type: 'text', admin: { description: 'City level at most.' } },
    { name: 'cvSummary', type: 'textarea', maxLength: 600, admin: { description: 'The paragraph under your name on the CV.' } },
    verificationField,
    ...internalFields,
  ],
}
