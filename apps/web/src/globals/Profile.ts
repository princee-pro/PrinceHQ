import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { internalFields, verificationField } from '@/fields/content'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

export const Profile: GlobalConfig = {
  slug: 'profile',
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'positioningLine', type: 'text' },
    { name: 'nowLine', type: 'text', admin: { description: 'The "Now" line on the home page.' } },
    { name: 'location', type: 'text', admin: { description: 'City level at most.' } },
    verificationField,
    ...internalFields,
  ],
}
