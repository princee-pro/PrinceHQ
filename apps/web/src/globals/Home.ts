import type { Field, GlobalConfig } from 'payload'

import { isLoggedIn, readPublishedGlobal } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import {
  DEFAULT_ACTIONS,
  DEFAULT_MOTION_LEVEL,
  DEFAULT_SCRIM,
  DEFAULT_SECTIONS,
  EFFECTS,
  HOME_SECTIONS,
  HOME_TARGET_OPTIONS,
  MOTION_LEVELS,
  SCRIMS,
} from '@/content/home'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

// The homepage (S1 section 4, DESIGN.md §9). Every value is typed: a target
// is chosen from a fixed list of internal routes, a section from a fixed
// list, the motion from fixed levels. Nothing here can inject CSS or HTML.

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
    description:
      'The homepage: hero text and actions, the portrait, the focus strip, the flagships, the order of the sections and the motion. Feeds / and the motion of every page.',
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
              name: 'positioning',
              type: 'text',
              maxLength: 160,
              admin: { description: "The line under the name. When empty, the Profile's positioning line is used." },
            },
            { name: 'description', type: 'textarea', maxLength: 320, admin: { description: 'One or two short, direct sentences.' } },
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
              admin: { description: 'The full-bleed background of the hero. Shown only when "Show the portrait" is on and the image is public.' },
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
              admin: { description: 'How strongly the portrait is darkened behind the text. Every option keeps the text readable.' },
            },
          ],
        },
        {
          label: 'Sections',
          fields: [
            {
              name: 'focusItems',
              type: 'array',
              labels: { singular: 'Focus item', plural: 'Focus strip' },
              maxRows: 6,
              admin: { description: 'The strip under the hero. When empty, it is hidden.' },
              fields: [
                { name: 'label', type: 'text', required: true, maxLength: 48 },
                { name: 'line', type: 'text', maxLength: 120, admin: { description: 'One short line.' } },
                { name: 'target', type: 'select', options: HOME_TARGET_OPTIONS },
              ],
            },
            {
              name: 'featuredProjects',
              type: 'relationship',
              relationTo: 'projects',
              hasMany: true,
              admin: {
                description:
                  'In this order. A project showing a PrinceHQ exhibit becomes the featured entry; the others become showcases. When empty, the flagship-tier projects are used.',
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
                    { name: 'section', type: 'select', required: true, options: [...HOME_SECTIONS] },
                    { name: 'visible', type: 'checkbox', defaultValue: true },
                  ],
                },
              ],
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
