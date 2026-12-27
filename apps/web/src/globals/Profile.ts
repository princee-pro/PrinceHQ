import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { internalFields, verificationField } from '@/fields/content'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

export const Profile: GlobalConfig = {
  slug: 'profile',
  label: 'Profile',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'profile' }) } },
    description: 'Who you are, in the few words that appear on the homepage, the About page and the CV.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    { name: 'name', type: 'text', label: 'Your name', required: true },
    {
      name: 'title',
      label: 'Your title',
      type: 'text',
      maxLength: 80,
      admin: { description: 'The line under your name. For example: AI systems and software engineer.' },
    },
    { name: 'positioningLine', type: 'text', label: 'One sentence about your work' },
    { name: 'nowLine', type: 'text', label: 'What you are doing now' },
    { name: 'location', type: 'text', label: 'Where you live', admin: { description: 'A city at most.' } },
    { name: 'cvSummary', type: 'textarea', label: 'The paragraph under your name on the CV', maxLength: 600 },
    verificationField,
    ...internalFields,
  ],
}
