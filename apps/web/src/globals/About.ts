import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { blocksField } from '@/blocks/exhibit-blocks'
import { LANGUAGE_LEVELS } from '@/content/options'
import { noGlobalGuideWords } from '@/hooks/guide-words'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// The About room, "The Maker" (P2-01 section 10).
export const About: GlobalConfig = {
  slug: 'about',
  label: 'About',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'about' }) } },
    description: 'Your story, your languages and what you care about.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { beforeChange: [noGlobalGuideWords], afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    {
      name: 'portrait',
      label: 'Your portrait',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Beside the title of the page, when the picture is public.' },
    },
    blocksField('Your story, part by part.'),
    { name: 'location', type: 'text', label: 'Where you live', admin: { description: 'A city at most.' } },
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
