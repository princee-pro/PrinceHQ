import { APIError, type CollectionConfig } from 'payload'

import { editControls } from '@/admin/edit-view'
import { blocksField } from '@/blocks/exhibit-blocks'
import { RESEARCH_BLOCKS } from '@/blocks/research-blocks'
import { missingForPublication, RESEARCH_KINDS, RESEARCH_PROGRESS, RESEARCH_SUBJECTS } from '@/content/research'
import { internalFields, moreSideFields, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

const defaults = contentCollectionDefaults('publications', () => EVERY_PUBLIC_ROUTE)

// The research section (ADR-0051): investigations, notes, articles, open
// questions. A publication cannot be shown to everyone before it says where
// its data comes from, what it cannot show and how to repeat it, and before
// the owner has read it himself.
export const Publications: CollectionConfig = {
  slug: 'publications',
  defaultSort: '-publishedOn',
  labels: { singular: 'Publication', plural: 'Research' },
  admin: {
    description: 'Investigations, technical notes, articles and open questions. Nothing here is called peer-reviewed.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'progress', 'reviewed', 'visibility', '_status', 'updatedAt'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'publications' }) } },
  },
  ...defaults,
  hooks: {
    ...defaults.hooks,
    beforeChange: [
      ...(defaults.hooks?.beforeChange ?? []),
      ({ data, originalDoc, context }) => {
        const next = { ...originalDoc, ...data }
        if (next._status !== 'published' || next.visibility !== 'public') return data
        const missing = missingForPublication(next)
        // The private preview on the owner's laptop may show a text he has not read yet; the page says so. No request from outside can set this.
        const open = context.unreviewedPreview === true ? missing.filter((what) => !what.startsWith('your own reading')) : missing
        if (open.length > 0) throw new APIError(`Before everyone can read this, it still needs: ${open.join('; ')}.`, 400, undefined, true)
        return data
      },
    ],
  },
  fields: [
    tabs([
      {
        label: 'What it is',
        fields: [
          { name: 'title', type: 'text', label: 'Title', required: true, maxLength: 140 },
          { name: 'abstract', type: 'textarea', label: 'Abstract', admin: { description: 'What was asked, what was done, what came out, in at most 150 words.' } },
          { name: 'question', type: 'textarea', label: 'The research question' },
          { name: 'finding', type: 'textarea', label: 'The result in one sentence', admin: { description: 'For lists. Leave it empty while there is no result.' } },
          { name: 'subjects', type: 'select', label: 'Fields', hasMany: true, options: [...RESEARCH_SUBJECTS] },
          { name: 'methods', type: 'text', label: 'Methods', hasMany: true },
        ],
      },
      { label: 'The text', fields: [blocksField('The publication, part by part. Figures and tables number themselves.', RESEARCH_BLOCKS)] },
      {
        label: 'What it rests on',
        fields: [
          { name: 'dataSource', type: 'textarea', label: 'Where the data comes from', admin: { description: 'Say “simulated” when it is. Name the licence and what it allows.' } },
          { name: 'limitations', type: 'text', label: 'What it cannot show', hasMany: true, admin: { description: 'One limitation each.' } },
          { name: 'reproduce', type: 'textarea', label: 'How to repeat it', admin: { description: 'The commands, one per line.' } },
          { name: 'setup', type: 'text', label: 'Versions, seeds and running time', hasMany: true },
          { name: 'codeUrl', type: 'text', label: 'The code', admin: { placeholder: 'https://github.com/…' } },
          { name: 'materials', type: 'relationship', label: 'Notebooks and files to download', relationTo: 'materials', hasMany: true, admin: { description: 'Each file keeps its own checks and its own switch.' } },
          {
            name: 'references',
            type: 'array',
            label: 'References, in the order of their numbers',
            labels: { singular: 'Reference', plural: 'References' },
            fields: [
              { name: 'authors', type: 'text', required: true },
              { name: 'title', type: 'text', required: true },
              { type: 'row', fields: [{ name: 'where', type: 'text', label: 'Journal, book or place' }, { name: 'year', type: 'number' }] },
              { name: 'url', type: 'text', label: 'Link', admin: { placeholder: 'https://doi.org/…' } },
            ],
          },
        ],
      },
      {
        label: 'Who made it',
        fields: [
          { name: 'assistance', type: 'textarea', label: 'How it was made', admin: { description: 'Shown to every reader: what an AI assistant did, and what you did.' } },
          { name: 'reviewed', type: 'checkbox', label: 'I have read it and stand behind it', defaultValue: false, admin: { description: 'Without this, it cannot be shown to everyone.' } },
          { name: 'reviewedOn', type: 'date', label: 'Read on', admin: { condition: (data) => data?.reviewed === true } },
        ],
      },
      {
        label: 'Connections',
        fields: [
          { name: 'projects', type: 'relationship', label: 'Projects it belongs to', relationTo: 'projects', hasMany: true },
          { name: 'skills', type: 'relationship', label: 'Skills it uses', relationTo: 'skills', hasMany: true },
          { name: 'related', type: 'relationship', label: 'Read next', relationTo: 'publications', hasMany: true },
        ],
      },
    ]),
    ...sideFields,
    { name: 'kind', type: 'select', label: 'Kind of work', required: true, defaultValue: 'investigation', options: [...RESEARCH_KINDS], admin: { position: 'sidebar' } },
    { name: 'progress', type: 'select', label: 'How far it is', required: true, defaultValue: 'ongoing', options: [...RESEARCH_PROGRESS], admin: { position: 'sidebar' } },
    { name: 'publishedOn', type: 'date', label: 'Its date', admin: { position: 'sidebar', description: 'The date readers see.' } },
    { name: 'version', type: 'text', maxLength: 20, admin: { position: 'sidebar', placeholder: '1.0' } },
    { name: 'featured', type: 'checkbox', label: 'Show it first', defaultValue: false, admin: { position: 'sidebar' } },
    slugField(),
    ...moreSideFields,
    ...internalFields,
  ],
}
