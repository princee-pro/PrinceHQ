import type { Field, GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import { WINGS } from '@/content/wings'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// The intro text and specimen label of each wing, edited by the owner
// (P2-01 section 2). One group per wing. The Colophon also lists its team
// and its governance rules here.
function wingGroup(key: string, name: string, extra: Field[] = []): Field {
  return {
    name: key,
    type: 'group',
    label: name,
    fields: [
      // Only the pages still in the first style show it. Kept, so nothing he wrote is lost.
      { name: 'label', type: 'text', admin: { hidden: true } },
      { name: 'intro', type: 'textarea', label: 'The introduction under the title', admin: { description: 'One or two short paragraphs. Separate them with a blank line.' } },
      {
        name: 'hideDrawing',
        type: 'checkbox',
        // Since ADR-0050 a page opens with its title and its content. The stored choice stays, so nothing is lost.
        defaultValue: false,
        admin: { hidden: true },
      },
      ...extra,
    ],
  }
}

const colophonExtras: Field[] = [
  {
    name: 'team',
    type: 'array',
    label: 'Who builds it',
    labels: { singular: 'Person or agent', plural: 'Who builds it' },
    fields: [
      { name: 'member', type: 'text', required: true },
      { name: 'responsibility', type: 'text', required: true },
    ],
  },
  {
    name: 'governance',
    type: 'array',
    label: 'The rules we work by',
    labels: { singular: 'Rule', plural: 'The rules we work by' },
    fields: [{ name: 'rule', type: 'text', required: true }],
  },
]

// The rules of the research page (ADR-0020).
const researchExtras: Field[] = [
  {
    name: 'rules',
    type: 'array',
    label: 'How I try not to fool myself',
    labels: { singular: 'Rule', plural: 'How I try not to fool myself' },
    admin: { description: 'The rules your research follows. Only what you really do: each one is read as a promise.' },
    fields: [
      { name: 'rule', type: 'text', required: true },
      { name: 'why', type: 'textarea' },
    ],
  },
]

// ADR-0036: every sentence of it follows from the records, and with thin
// records it still says something untrue. So it waits for him.
const skillsExtras: Field[] = [
  {
    name: 'showFirstMet',
    type: 'checkbox',
    label: 'Show “In the order I met them”',
    defaultValue: false,
    admin: {
      description:
        'A staircase of your skills, each at the first dated school, role or course that names it. Switch it on when your schools and roles name their skills. Until then it would say you met Python later than you did. The same switch puts “When” on the page of every skill; a skill for which you gave your own year shows it anyway. Everything you need for this is under To confirm.',
    },
  },
]

// ADR-0049: the library opens with a sentence. Its own one counts the questions.
const workExtras: Field[] = [
  { name: 'heading', type: 'text', label: 'The sentence at the top of the library', maxLength: 90, admin: { description: 'Empty: the site counts, for example “Fourteen questions, and what became of them”.' } },
]

export const Wings: GlobalConfig = {
  slug: 'wings',
  label: 'Page texts',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'wings' }) } },
    description: 'What each section says under its title. Empty: the site uses its own words.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    { ...wingGroup('atrium', 'Atrium (retired)'), admin: { hidden: true } } as Field,
    // Two wings that became part of Projects (ADR-0019). Their words are kept, and not shown.
    { ...wingGroup('collections', 'Collections (retired: part of Projects)'), admin: { hidden: true } } as Field,
    { ...wingGroup('laboratory', 'Laboratory (retired: part of Projects)'), admin: { hidden: true } } as Field,
    ...WINGS.map((wing) => wingGroup(wing.key, wing.name, wing.key === 'colophon' ? colophonExtras : wing.key === 'research' ? researchExtras : wing.key === 'skills' ? skillsExtras : wing.key === 'work' ? workExtras : [])),
    {
      type: 'collapsible',
      label: 'Every number',
      admin: { description: 'The page /numbers collects each number of your pages with its source. Only this list is written here.' },
      fields: [
        {
          name: 'uncounted',
          type: 'array',
          label: 'Numbers you do not give, and why',
          labels: { singular: 'Number', plural: 'Numbers you do not give' },
          fields: [
            { name: 'what', type: 'text', label: 'The number', required: true, maxLength: 120 },
            { name: 'why', type: 'textarea', label: 'Why it is not there', required: true },
          ],
        },
      ],
    },
  ],
}
