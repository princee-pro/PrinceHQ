import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { blocksField, ROOM_BLOCKS } from '@/blocks/exhibit-blocks'
import {
  DISCIPLINES,
  GALLERIES,
  LAB_STATUSES,
  LINK_KINDS,
  PROJECT_CATEGORIES,
  PROJECT_IDENTITIES,
  PROJECT_NATURES,
  PROJECT_STATUSES,
  PROJECT_TIERS,
} from '@/content/options'
import { PROJECT_FIGURES } from '@/content/project-figures'
import { contentFields, orderField, periodField, slugField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    group: ADMIN_GROUP.exhibits,
    description: 'Every project: flagships and the library. Feeds /projects, the homepage, the Record and search.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'nature', 'status', 'order', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('projects')] } },
  },
  // A project appears in several wings (galleries, record, archive, search),
  // so the whole public layout is revalidated, plus its own exhibit page.
  ...contentCollectionDefaults((doc) => [
    ...EVERY_PUBLIC_ROUTE,
    { path: '/' },
    ...(typeof doc.slug === 'string' && doc.slug !== '' ? [{ path: `/projects/${doc.slug}` }] : []),
  ]),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    orderField,
    {
      name: 'gallery',
      type: 'select',
      required: true,
      defaultValue: 'collection',
      index: true,
      options: GALLERIES,
      admin: { position: 'sidebar', description: 'Flagships open the projects page. Everything else is filed in the library below them.' },
    },
    {
      name: 'category',
      type: 'select',
      index: true,
      options: PROJECT_CATEGORIES,
      admin: { position: 'sidebar', description: 'The part of the library it is filed under. Empty: under "Also in progress".' },
    },
    {
      name: 'nature',
      type: 'select',
      index: true,
      options: PROJECT_NATURES,
      admin: { position: 'sidebar', description: 'What kind of work it is. A design study is a design: the site never presents it as a finished system.' },
    },
    {
      name: 'labStatus',
      type: 'select',
      options: LAB_STATUSES,
      admin: { position: 'sidebar', condition: (data) => data?.gallery === 'laboratory' },
    },
    { name: 'tier', type: 'select', required: true, defaultValue: 'standard', options: PROJECT_TIERS },
    // enumName: Payload would name this enum like the drafts field "_status" and collide.
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_projects_record_status',
      options: PROJECT_STATUSES,
      admin: { description: 'Optional. Leave it empty when there is nothing certain to say.' },
    },
    { name: 'discipline', type: 'select', hasMany: true, options: DISCIPLINES },
    { name: 'role', type: 'text', admin: { description: "The owner's role in the project." } },
    periodField('For your own record only: a project shows no dates on the public site.'),
    { name: 'summary', type: 'textarea' },
    {
      name: 'question',
      type: 'textarea',
      maxLength: 240,
      admin: { description: 'The one question the project tries to answer. Set large on its page.' },
    },
    {
      name: 'figure',
      type: 'select',
      options: [...PROJECT_FIGURES],
      admin: { description: 'The line drawing that stands for the project in the library and at the top of its page.' },
    },
    {
      name: 'identity',
      type: 'select',
      options: PROJECT_IDENTITIES,
      admin: { description: 'Its own colours, on its own pages only. For a flagship.' },
    },
    // S2: the homepage's words for the project.
    {
      name: 'tagline',
      type: 'text',
      maxLength: 90,
      admin: { description: 'One line for "On my desk now" on the homepage, at most 90 characters.' },
    },
    {
      name: 'stateNote',
      type: 'text',
      admin: { description: 'Where the project stands, in plain words: for example "Paused for a hardware upgrade".' },
    },
    {
      name: 'headline',
      type: 'text',
      admin: { description: 'The headline of its band on the homepage (AXIIS and FXIL): for example "AXIIS asks before it acts."' },
    },
    { name: 'cvLine', type: 'textarea', maxLength: 260, admin: { description: 'What the CV says about it, in one sentence. Empty: it is not on the CV.' } },
    { name: 'body', type: 'richText' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'skills', type: 'relationship', relationTo: 'skills', hasMany: true },
    {
      name: 'stack',
      type: 'relationship',
      relationTo: 'skills',
      hasMany: true,
      admin: { description: 'Technologies used. "Skills" holds the capabilities the project evidences.' },
    },
    { name: 'organizations', type: 'relationship', relationTo: 'organizations', hasMany: true },
    {
      name: 'links',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'kind', type: 'select', required: true, defaultValue: 'documentation', options: LINK_KINDS },
      ],
    },
    {
      name: 'figureParts',
      type: 'array',
      labels: { singular: 'Part', plural: 'The drawing, part by part' },
      admin: {
        initCollapsed: true,
        description: 'What each part of the drawing stands for, in the order the drawing numbers them. Empty: the site uses its own words for the drawing.',
      },
      fields: [
        { name: 'label', type: 'text', required: true, maxLength: 40 },
        { name: 'text', type: 'textarea', required: true, maxLength: 240 },
        { name: 'href', type: 'text', admin: { description: 'Optional: where to read more, for example #architecture or /skills/python.' } },
      ],
    },
    {
      name: 'related',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      maxRows: 4,
      admin: { description: 'What to read after this project, in your order. Empty: the projects that share the most skills with it.' },
    },
    blocksField('The project’s first page, block by block. Deeper pages are made under Project pages.', ROOM_BLOCKS),
    ...contentFields,
  ],
}
