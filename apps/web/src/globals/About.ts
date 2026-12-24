import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
import { blocksField } from '@/blocks/exhibit-blocks'
import { LANGUAGE_LEVELS } from '@/content/options'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

// The About room, "The Maker" (P2-01 section 10).
export const About: GlobalConfig = {
  slug: 'about',
  admin: {
    group: ADMIN_GROUP.museum,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('about')] } },
    description: 'Your portrait, story, languages and interests. Feeds /about.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Shown beside the title of the About page, when the image is public.' },
    },
    blocksField('Your story, block by block.'),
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
