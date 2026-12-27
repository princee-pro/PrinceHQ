import type { CollectionConfig } from 'payload'

import { fieldIsLoggedIn } from '@/access'
import { editControls } from '@/admin/edit-view'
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
import { PROJECT_STANDINGS } from '@/content/projects'
import { internalFields, moreSideFields, orderField, periodField, remindField, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  defaultSort: 'order',
  admin: {
    description: 'Your projects, from the flagships to the design studies.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'gallery', 'nature', 'visibility', '_status', 'updatedAt'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'projects' }) } },
  },
  // A project appears in several wings (galleries, record, archive, search),
  // so the whole public layout is revalidated, plus its own exhibit page.
  ...contentCollectionDefaults('projects', (doc) => [
    ...EVERY_PUBLIC_ROUTE,
    { path: '/' },
    ...(typeof doc.slug === 'string' && doc.slug !== '' ? [{ path: `/projects/${doc.slug}` }] : []),
  ]),
  fields: [
    { name: 'title', type: 'text', label: 'Name', required: true },
    tabs([
      {
        label: 'The project',
        fields: [
          { name: 'summary', type: 'textarea', label: 'In two sentences', admin: { description: 'What lists, the search and a shared link show.' } },
          { name: 'question', type: 'textarea', label: 'The question it answers', maxLength: 240, admin: { description: 'One question, set large on its page.' } },
          { name: 'role', type: 'text', label: 'Your part in it' },
          {
            type: 'row',
            fields: [
              // enumName: Payload would name this enum like the drafts field "_status" and collide.
              { name: 'status', type: 'select', label: 'How far it is', enumName: 'enum_projects_record_status', options: PROJECT_STATUSES, admin: { description: 'Empty, when there is nothing certain to say.' } },
              { name: 'stateNote', type: 'text', label: 'The same, in your words', admin: { description: 'For example: Paused for a hardware upgrade.' } },
            ],
          },
          { name: 'discipline', type: 'select', label: 'Fields of work', hasMany: true, options: DISCIPLINES },
        ],
      },
      {
        label: 'Its page',
        description: 'The first page of the project. More pages are made under “Its pages and downloads”, beside this form.',
        fields: [
          { name: 'body', type: 'richText', label: 'The story' },
          blocksField('Parts below the story: figures, tables, exhibits, decisions.', ROOM_BLOCKS),
          {
            name: 'links',
            type: 'array',
            label: 'Links',
            labels: { singular: 'Link', plural: 'Links' },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'label', type: 'text', required: true },
                  { name: 'url', type: 'text', label: 'Address', required: true },
                  { name: 'kind', type: 'select', required: true, defaultValue: 'documentation', options: LINK_KINDS },
                ],
              },
            ],
          },
        ],
      },
      {
        label: 'Connections',
        description: 'What a visitor can follow from here, and what the skills pages show as evidence.',
        fields: [
          { name: 'skills', type: 'relationship', label: 'Skills it shows', relationTo: 'skills', hasMany: true },
          { name: 'stack', type: 'relationship', label: 'Tools it is made with', relationTo: 'skills', hasMany: true },
          { name: 'madeWith', type: 'text', label: 'Made with, in your words', maxLength: 240, admin: { description: 'Shown instead of the names above, for example when two generations of a project were made with different things. It says nothing about how well you know them.' } },
          { name: 'organizations', type: 'relationship', label: 'Organisations', relationTo: 'organizations', hasMany: true },
          { name: 'related', type: 'relationship', label: 'Read next', relationTo: 'projects', hasMany: true, maxRows: 4, admin: { description: 'In your order. Empty: the projects that share the most skills with it.' } },
        ],
      },
      {
        label: 'Its look',
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'figure', type: 'select', label: 'Its drawing', options: [...PROJECT_FIGURES], admin: { width: '50%', description: 'The object that stands for it on the homepage and in the library.' } },
              { name: 'standing', type: 'select', label: 'How much of it stands', options: [...PROJECT_STANDINGS], admin: { width: '50%', description: 'It is drawn solid, half, or as an outline. Empty: the site goes by “How far it is”.' } },
            ],
          },
          {
            name: 'parts',
            type: 'array',
            label: 'Its parts, and how far each one is',
            labels: { singular: 'Part', plural: 'Its parts, and how far each one is' },
            maxRows: 12,
            admin: { initCollapsed: true, description: 'For AXIIS and FX Intelligence Lab: the homepage draws these. The lab has six rooms, in the order a number walks through them.' },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'name', type: 'text', required: true, maxLength: 40, admin: { width: '60%' } },
                  { name: 'standing', type: 'select', label: 'How much of it stands', required: true, defaultValue: 'building', options: [...PROJECT_STANDINGS], admin: { width: '40%' } },
                ],
              },
              { name: 'text', type: 'textarea', label: 'What it does', maxLength: 240 },
              { name: 'href', type: 'text', label: 'Where to read more', admin: { description: 'For example #architecture or /projects/axiis/memory.' } },
            ],
          },
          {
            name: 'figureParts',
            type: 'array',
            label: 'The drawing, part by part',
            labels: { singular: 'Part', plural: 'The drawing, part by part' },
            admin: { initCollapsed: true, description: 'What each part of the drawing stands for, in the order the drawing numbers them. Empty: the site uses its own words.' },
            fields: [
              { name: 'label', type: 'text', required: true, maxLength: 40 },
              { name: 'text', type: 'textarea', label: 'What it stands for', required: true, maxLength: 240 },
              { name: 'href', type: 'text', label: 'Where to read more', admin: { description: 'For example #architecture or /skills/python.' } },
            ],
          },
          { name: 'cover', type: 'upload', label: 'A picture', relationTo: 'media' },
          { name: 'identity', type: 'select', label: 'Its own colours', options: PROJECT_IDENTITIES, admin: { description: 'For a flagship, and only on its own pages.' } },
        ],
      },
      {
        label: 'Homepage and CV',
        fields: [
          { name: 'tagline', type: 'text', label: 'Its line under “On my desk now”', maxLength: 90, admin: { description: 'At most 90 characters.' } },
          { name: 'headline', type: 'text', label: 'The headline of its own band', admin: { description: 'For AXIIS and FXIL. For example: AXIIS asks before it acts.' } },
          { name: 'cvLine', type: 'textarea', label: 'Its sentence on the CV', maxLength: 260, admin: { description: 'Empty: it is not on the CV.' } },
        ],
      },
      {
        label: 'For yourself',
        description: 'Nothing here is ever public.',
        // ADR-0018, and the owner's word: a project shows no dates. Its period cannot be read from outside either.
        fields: [periodField('For your own record. A project shows no dates on the site.', { read: fieldIsLoggedIn }), ...internalFields],
      },
    ]),
    ...sideFields,
    { name: 'gallery', type: 'select', label: 'Where it stands', required: true, defaultValue: 'collection', index: true, options: GALLERIES, admin: { position: 'sidebar', description: 'Flagships open the Projects page. Everything else is in the library below them.' } },
    { name: 'category', type: 'select', label: 'Part of the library', index: true, options: PROJECT_CATEGORIES, admin: { position: 'sidebar', description: 'Empty: under “Also in progress”.' } },
    { name: 'nature', type: 'select', label: 'Kind of work', index: true, options: PROJECT_NATURES, admin: { position: 'sidebar', description: 'A design study is a design: the site never presents it as a finished system.' } },
    { name: 'labStatus', type: 'select', label: 'State of the experiment', options: LAB_STATUSES, admin: { position: 'sidebar', condition: (data) => data?.gallery === 'laboratory' } },
    { name: 'tier', type: 'select', label: 'Weight on the homepage', required: true, defaultValue: 'standard', options: PROJECT_TIERS, admin: { position: 'sidebar', description: 'Flagships come first while no project is chosen for the homepage.' } },
    slugField({ taken: ['compare'] }),
    orderField,
    remindField,
    ...moreSideFields,
  ],
}
