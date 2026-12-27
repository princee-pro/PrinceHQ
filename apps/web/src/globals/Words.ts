import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// S6-C: technical words in plain language. A page that uses one of them says
// so and explains it; /words lists them all.
export const Words: GlobalConfig = {
  slug: 'words',
  label: 'Plain words',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'words' }) } },
    description: 'Technical words in plain language. Every project page that uses one offers the explanation, and one page lists them all.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    {
      name: 'words',
      label: 'Words',
      type: 'array',
      labels: { singular: 'Word', plural: 'Words' },
      admin: { description: 'The order does not matter: the site sorts them.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'word', type: 'text', required: true, maxLength: 60 },
            { name: 'also', type: 'text', maxLength: 120, admin: { description: 'Other ways it is written, separated by commas.' } },
          ],
        },
        { name: 'plain', type: 'textarea', required: true, maxLength: 400, admin: { description: 'One or two sentences for someone who has never heard it.' } },
      ],
    },
  ],
}
