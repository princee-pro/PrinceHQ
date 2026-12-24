import type { Field, GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { previewGlobalControl } from '@/admin/site-path'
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
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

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
    group: ADMIN_GROUP.museum,
    components: { elements: { beforeDocumentControls: [previewGlobalControl('home')] } },
    description:
      'The homepage: the hero, the portrait, the featured projects, the copy of each band, the order of the sections and the motion. Feeds / and the motion of every page.',
  },
  access: { read: readPublishedGlobal, readVersions: isLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            {
              name: 'heroLede',
              type: 'textarea',
              maxLength: 320,
              admin: {
                description:
                  'The paragraph beside the portrait, set in Newsreader. Your role line above it comes from the Profile (title and location).',
              },
            },
            {
              name: 'positioning',
              type: 'text',
              maxLength: 160,
              admin: { description: "Used as the hero's paragraph only while the field above is empty. When both are empty, the Profile's positioning line is used." },
            },
            {
              name: 'description',
              type: 'textarea',
              maxLength: 320,
              admin: { description: 'Not shown since Studio II (S2): the new hero has no place for it. Kept so nothing you wrote is lost.' },
            },
            action('primaryAction', 'Primary action', DEFAULT_ACTIONS.primary),
            action('secondaryAction', 'Secondary action', DEFAULT_ACTIONS.secondary),
          ],
        },
        {
          label: 'Portrait',
          fields: [
            {
              name: 'portrait',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'The portrait on the right of the hero. Shown only when "Show the portrait" is on and the image is public.' },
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
              type: 'select',
              options: [...SCRIMS],
              defaultValue: DEFAULT_SCRIM,
              admin: {
                description:
                  'How far the dark fade under your name reaches into the portrait. Strong is the reference design; soft and standard show more of the photograph.',
              },
            },
          ],
        },
        {
          label: 'Sections',
          fields: [
            {
              name: 'featuredProjects',
              type: 'relationship',
              relationTo: 'projects',
              hasMany: true,
              admin: {
                description:
                  'In this order. The first three are "On my desk now", each with its tagline and state note. When empty, the flagship-tier projects are used.',
              },
            },
            {
              name: 'sections',
              type: 'array',
              labels: { singular: 'Section', plural: 'Sections' },
              admin: {
                description:
                  "The page's order. A section that is not listed, or not visible, is not shown. When empty, every section is shown in the default order.",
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
              admin: {
                description: 'Not shown since Studio II (S2): "On my desk now" lists the first three featured projects instead. Kept so nothing you wrote is lost.',
              },
              fields: [
                { name: 'label', type: 'text', required: true, maxLength: 48 },
                { name: 'line', type: 'text', maxLength: 120, admin: { description: 'One short line.' } },
                { name: 'target', type: 'select', options: HOME_TARGET_OPTIONS },
              ],
            },
          ],
        },
        {
          label: 'Band copy',
          fields: [
            {
              name: 'bench',
              type: 'group',
              label: 'Also on the bench',
              admin: { description: 'The heading and paragraph above the list of other projects. The rows come from the projects themselves.' },
              fields: [
                { name: 'heading', type: 'text', maxLength: 120 },
                { name: 'lede', type: 'textarea', maxLength: 320 },
              ],
            },
            {
              name: 'method',
              type: 'group',
              label: 'How I work',
              admin: { description: 'The working method, on linen. Starts with the reference copy; the section is hidden while it has no heading.' },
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
            {
              name: 'recordNote',
              type: 'textarea',
              maxLength: 320,
              admin: { description: 'Under the three columns of the record: for example, how your roles stay confidential.' },
            },
            {
              name: 'contactHeading',
              type: 'text',
              maxLength: 120,
              admin: { description: 'The large statement of the contact band. When empty, the band is headed "Contact".' },
            },
          ],
        },
        {
          label: 'Motion',
          fields: [
            {
              name: 'motionLevel',
              type: 'select',
              options: [...MOTION_LEVELS],
              defaultValue: DEFAULT_MOTION_LEVEL,
              admin: { description: 'For every page. A visitor who asks their system for reduced motion always gets none.' },
            },
            {
              name: 'effects',
              type: 'group',
              admin: { description: 'Each effect can be switched off. Calm turns off everything but the reveals.' },
              fields: EFFECTS.map((effect) => ({ name: effect.value, type: 'checkbox' as const, label: effect.label, defaultValue: true })),
            },
          ],
        },
      ],
    },
  ],
}
