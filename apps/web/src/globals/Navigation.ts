import type { GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { NAV_ENTRIES } from '@/content/navigation'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// ADR-0020: what the pages are called, which of them the header shows, and
// how the search understands a visitor. The routes themselves stay in code.
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menus and search',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'navigation' }) } },
    description: 'What is in the menu, in which order and under which name, and how the search understands a visitor.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    {
      name: 'items',
      label: 'Pages in the menu',
      type: 'array',
      labels: { singular: 'Page', plural: 'Pages' },
      admin: {
        description:
          'Drag to reorder. A page you do not list keeps its own name and stays in the menu, so nothing can be lost here. With no rows, the site uses its own order.',
      },
      fields: [
        { name: 'page', type: 'select', required: true, options: NAV_ENTRIES.map(({ key, label }) => ({ value: key, label })) },
        { name: 'label', type: 'text', maxLength: 18, admin: { description: 'Another name for it. Short: at most 18 characters. Empty keeps the usual name.' } },
        { name: 'header', type: 'checkbox', defaultValue: true, admin: { description: 'Show it in the header. Otherwise it is only in the menu and in search.' } },
      ],
    },
    {
      name: 'suggestions',
      label: 'Suggested searches',
      type: 'array',
      labels: { singular: 'Suggested search', plural: 'Suggested searches' },
      maxRows: 8,
      admin: { description: 'Offered when someone opens the search and has typed nothing yet.' },
      fields: [{ name: 'text', type: 'text', required: true, maxLength: 40 }],
    },
    {
      name: 'synonyms',
      label: 'Words that mean the same',
      type: 'array',
      labels: { singular: 'Meaning', plural: 'Words that mean the same' },
      admin: { description: 'When someone types the first, the search also looks for the second. For example "resume" and "CV".' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'said', type: 'text', required: true, admin: { description: 'What a visitor may type.' } },
            { name: 'means', type: 'text', required: true, admin: { description: 'What the site calls it. Several words are separated by commas.' } },
          ],
        },
      ],
    },
  ],
}
