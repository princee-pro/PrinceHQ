import type { Field, GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
import { WINGS } from '@/content/wings'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

// The intro text and specimen label of each wing, edited by the owner
// (P2-01 section 2). One group per wing. The Colophon also lists its team
// and its governance rules here.
function wingGroup(key: string, name: string, extra: Field[] = []): Field {
  return {
    name: key,
    type: 'group',
    label: name,
    fields: [
      { name: 'label', type: 'text', admin: { description: 'Specimen label, for example "Wing A · Flagships".' } },
      { name: 'intro', type: 'textarea', admin: { description: 'One or two short paragraphs. Separate them with a blank line.' } },
      {
        name: 'hideDrawing',
        type: 'checkbox',
        defaultValue: false,
        admin: { description: 'Every page opens with a drawing made from its own records. Tick to open this one without it.' },
      },
      ...extra,
    ],
  }
}

const colophonExtras: Field[] = [
  {
    name: 'team',
    type: 'array',
    labels: { singular: 'Team member', plural: 'Team' },
    fields: [
      { name: 'member', type: 'text', required: true },
      { name: 'responsibility', type: 'text', required: true },
    ],
  },
  {
    name: 'governance',
    type: 'array',
    labels: { singular: 'Rule', plural: 'Governance rules' },
    fields: [{ name: 'rule', type: 'text', required: true }],
  },
]

// The rules of the research page (ADR-0020).
const researchExtras: Field[] = [
  {
    name: 'rules',
    type: 'array',
    labels: { singular: 'Rule', plural: 'How I try not to fool myself' },
    admin: { description: 'The rules your research follows. Only what you really do: each one is read as a promise.' },
    fields: [
      { name: 'rule', type: 'text', required: true },
      { name: 'why', type: 'textarea' },
    ],
  },
]

export const Wings: GlobalConfig = {
  slug: 'wings',
  label: 'Page texts',
  admin: {
    group: ADMIN_GROUP.museum,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('wings')] } },
    description: "Each wing's specimen label and intro. Feeds the Atrium's floor plan and every wing's header.",
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    wingGroup('atrium', 'Atrium (floor plan)'),
    // Two wings that became part of Projects (ADR-0019). Their words are kept, and not shown.
    { ...wingGroup('collections', 'Collections (retired: part of Projects)'), admin: { hidden: true } } as Field,
    { ...wingGroup('laboratory', 'Laboratory (retired: part of Projects)'), admin: { hidden: true } } as Field,
    ...WINGS.map((wing) => wingGroup(wing.key, wing.name, wing.key === 'colophon' ? colophonExtras : wing.key === 'research' ? researchExtras : [])),
  ],
}
