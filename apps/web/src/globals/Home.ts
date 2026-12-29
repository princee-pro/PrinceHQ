import type { Field, GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { deskField, editControls } from '@/admin/edit-view'
import {
  DEFAULT_ACTIONS,
  DEFAULT_METHOD,
  DEFAULT_MOTION_LEVEL,
  DEFAULT_SCRIM,
  DEFAULT_SECTIONS,
  EFFECTS,
  HOME_TARGET_OPTIONS,
  isRetiredSection,
  MOTION_LEVELS,
  SCRIMS,
  SECTION_OPTIONS,
} from '@/content/home'
import { chronicleGlobal } from '@/hooks/chronicle'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'
import { thinGlobalVersions } from '@/hooks/thin-versions'

// The homepage (S1 section 4, DESIGN.md §9; Studio II in S2). Every value is
// typed: a target is chosen from a fixed list of internal routes, a section
// from a fixed list, the motion from fixed levels. Nothing here can inject
// CSS or HTML. S2 only adds fields: nothing stored before is dropped.

function action(name: string, label: string, defaults: { label: string; target: string }): Field {
  return {
    name,
    type: 'group',
    label,
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'label', type: 'text', maxLength: 40, defaultValue: defaults.label },
          { name: 'target', type: 'select', options: HOME_TARGET_OPTIONS, defaultValue: defaults.target },
        ],
      },
    ],
  }
}

const focusPoint = (name: string, label: string, description: string): Field => ({
  name,
  type: 'number',
  label,
  min: 0,
  max: 100,
  defaultValue: 50,
  admin: { description, step: 5 },
})

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Homepage',
  admin: {
    components: { elements: { beforeDocumentControls: editControls({ global: 'home' }) } },
    description:
      'The first page: its opening, the projects on it, the order of its sections, and the motion of every page.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [thinGlobalVersions, chronicleGlobal, revalidateGlobalAfterChange] },
  fields: [
    deskField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Opening',
          fields: [
            {
              name: 'heroLede',
              label: 'The paragraph beside your portrait',
              type: 'textarea',
              maxLength: 320,
              admin: {
                description:
                  'The line above it, with your title and your city, comes from Profile.',
              },
            },
            {
              name: 'positioning',
              label: 'A shorter one',
              type: 'text',
              maxLength: 160,
              admin: { description: 'Used only while the paragraph above is empty.' },
            },
            {
              name: 'description',
              type: 'textarea',
              maxLength: 320,
              // No place on the page since S2. Kept, so nothing he wrote is lost.
              admin: { hidden: true },
            },
            action('primaryAction', 'First button', DEFAULT_ACTIONS.primary),
            action('secondaryAction', 'Second button', DEFAULT_ACTIONS.secondary),
          ],
        },
        {
          label: 'Portrait',
          fields: [
            {
              name: 'portrait',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Shown when the switch below is on and the picture is public.' },
            },
            {
              name: 'portraitDrawing',
              label: 'The same portrait, drawn',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'The other side of the seam: exactly the same size and place as the picture above. Empty: there is only the photograph.' },
            },
            {
              type: 'row',
              fields: [
                focusPoint('portraitFocusX', 'Focal point, horizontal', '0 is the left edge, 100 the right.'),
                focusPoint('portraitFocusY', 'Focal point, vertical', '0 is the top, 100 the bottom.'),
              ],
            },
            { name: 'showPortrait', type: 'checkbox', label: 'Show the portrait', defaultValue: false },
            {
              name: 'scrim',
              label: 'The dark under your name',
              type: 'select',
              options: [...SCRIMS],
              defaultValue: DEFAULT_SCRIM,
              admin: {
                description:
                  'How far it reaches into the portrait. Soft shows more of the photograph.',
              },
            },
          ],
        },
        {
          label: 'Sections',
          fields: [
            {
              name: 'featuredProjects',
              label: 'Projects on the homepage',
              type: 'relationship',
              relationTo: 'projects',
              hasMany: true,
              admin: {
                description:
                  'In this order, before the others. AXIIS and FX Intelligence Lab have sections of their own.',
              },
            },
            {
              name: 'sections',
              label: 'Sections, in order',
              type: 'array',
              labels: { singular: 'Section', plural: 'Sections' },
              admin: {
                description:
                  'Drag to move one. A section that is not listed, or switched off, is not shown.',
              },
              defaultValue: DEFAULT_SECTIONS.map((section) => ({ section, visible: true })),
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'section',
                      type: 'select',
                      required: true,
                      options: SECTION_OPTIONS,
                      // The retired S1 sections stay valid for rows stored before S2,
                      // but are no longer offered.
                      filterOptions: ({ options, siblingData }) =>
                        options.filter((option) => {
                          const value = typeof option === 'string' ? option : option.value
                          return !isRetiredSection(value) || value === (siblingData as { section?: unknown } | undefined)?.section
                        }),
                    },
                    { name: 'visible', type: 'checkbox', defaultValue: true },
                  ],
                },
              ],
            },
            {
              name: 'focusItems',
              type: 'array',
              labels: { singular: 'Focus item', plural: 'Focus strip (retired)' },
              maxRows: 6,
              // No place on the page since S2. Kept, so nothing he wrote is lost.
              admin: { hidden: true },
              fields: [
                { name: 'label', type: 'text', required: true, maxLength: 48 },
                { name: 'line', type: 'text', maxLength: 120, admin: { description: 'One short line.' } },
                { name: 'target', type: 'select', options: HOME_TARGET_OPTIONS },
              ],
            },
          ],
        },
        {
          label: 'Texts',
          fields: [
            {
              name: 'sides',
              type: 'group',
              label: 'Two sides',
              admin: { description: 'Under your portrait. The site adds what solid, half and outline mean. Without a heading, the section is not shown.' },
              fields: [
                { name: 'heading', type: 'text', maxLength: 120 },
                { name: 'lede', type: 'textarea', maxLength: 320 },
              ],
            },
            {
              name: 'bench',
              type: 'group',
              label: 'The other projects',
              admin: { description: 'Above their drawings.' },
              fields: [
                { name: 'heading', type: 'text', maxLength: 120 },
                { name: 'lede', type: 'textarea', maxLength: 320 },
              ],
            },
            {
              name: 'method',
              type: 'group',
              label: 'How I work',
              admin: { description: 'Without a heading, the section is not shown.' },
              fields: [
                { name: 'heading', type: 'text', maxLength: 120, defaultValue: DEFAULT_METHOD.heading },
                { name: 'lede', type: 'textarea', maxLength: 400, defaultValue: DEFAULT_METHOD.lede },
                {
                  name: 'steps',
                  type: 'array',
                  labels: { singular: 'Step', plural: 'Steps' },
                  maxRows: 6,
                  defaultValue: DEFAULT_METHOD.steps.map((step) => ({ ...step })),
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'title', type: 'text', required: true, maxLength: 40 },
                        { name: 'detail', type: 'text', maxLength: 120 },
                      ],
                    },
                  ],
                },
              ],
            },
            { name: 'recordHeading', label: 'The sentence above your record', type: 'text', maxLength: 120, admin: { description: 'Empty: it says My record.' } },
            {
              name: 'recordNote',
              label: 'The note under your record',
              type: 'textarea',
              maxLength: 320,
              admin: { description: 'For example, how your roles stay confidential.' },
            },
            {
              name: 'contactHeading',
              label: 'The large sentence above the contact section',
              type: 'text',
              maxLength: 120,
              admin: { description: 'Empty: it says Contact.' },
            },
          ],
        },
        {
          label: 'Motion',
          fields: [
            {
              name: 'motionLevel',
              label: 'How much moves',
              type: 'select',
              options: [...MOTION_LEVELS],
              defaultValue: DEFAULT_MOTION_LEVEL,
              admin: { description: 'Off removes the short fade between two pages. A visitor who asks their system for less motion never gets it.' },
            },
            {
              name: 'effects',
              label: 'Effects',
              type: 'group',
              // The pointer and scroll effects of the earlier designs. The site has none since ADR-0050; what was stored stays.
              admin: { hidden: true },
              fields: EFFECTS.map((effect) => ({ name: effect.value, type: 'checkbox' as const, label: effect.label, defaultValue: true })),
            },
          ],
        },
      ],
    },
  ],
}
