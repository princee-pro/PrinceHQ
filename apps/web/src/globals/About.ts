import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { blocksField } from '@/blocks/exhibit-blocks'
import { LANGUAGE_LEVELS } from '@/content/options'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

// The About room, "The Maker" (P2-01 section 10).
export const About: GlobalConfig = {
  slug: 'about',
  admin: {
    group: ADMIN_GROUP.museum,
    description: 'The Maker: portrait, narrative, languages and interests. Feeds /about.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Shown in black and white. Without one, a monogram plate is shown.' },
    },
    blocksField('A third-person narrative, block by block.'),
    { name: 'location', type: 'text', admin: { description: 'City level at most.' } },
    {
      name: 'languages',
      type: 'array',
      fields: [
        { name: 'language', type: 'text', required: true },
        { name: 'level', type: 'select', required: true, options: LANGUAGE_LEVELS },
      ],
    },
    { name: 'interests', type: 'array', fields: [{ name: 'interest', type: 'text', required: true }] },
  ],
}
