import type { Block, Field } from 'payload'

import { diagramGraphErrors, metricsWithoutSource } from '@/content/exhibit-rules'
import { EVIDENCE_KINDS, PERIOD_PRECISIONS, STAGE_STATUSES } from '@/content/options'

// The exhibit system (P2-01 section 3). Offered on Projects, Experience,
// Notes and the About global. Every block may carry a heading, which becomes
// an entry in the exhibit's table of contents.
//
// Drafts skip Payload's validation, so the rules that matter for honesty
// (a metric needs a source, a diagram must be well formed) are also enforced
// by the import command and by the public-data module, which drops what
// breaks them.

const heading: Field = {
  name: 'heading',
  type: 'text',
  admin: { description: 'Optional. Becomes an entry in the table of contents.' },
}

const narrative: Block = {
  slug: 'narrative',
  labels: { singular: 'Narrative', plural: 'Narratives' },
  fields: [
    heading,
    { name: 'body', type: 'richText', required: true },
    { name: 'dropCap', type: 'checkbox', defaultValue: false },
    { name: 'pullQuote', type: 'textarea', admin: { description: 'Optional quotation set beside the text.' } },
  ],
}

const specimen: Block = {
  slug: 'specimen',
  labels: { singular: 'Specimen', plural: 'Specimens' },
  fields: [
    heading,
    {
      name: 'specimenId',
      type: 'text',
      admin: { description: 'Catalogue ID, for example PHQ-001. Status, discipline and stack come from the record.' },
    },
    {
      name: 'rows',
      type: 'array',
      admin: { description: 'Additional rows.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
  ],
}

const diagram: Block = {
  slug: 'diagram',
  labels: { singular: 'Diagram', plural: 'Diagrams' },
  fields: [
    heading,
    { name: 'title', type: 'text', required: true, admin: { description: 'The diagram title, read by screen readers.' } },
    { name: 'description', type: 'textarea' },
    {
      name: 'graph',
      type: 'json',
      required: true,
      admin: {
        description:
          '{ "nodes": [{ "id": "a", "label": "A", "group": "core" }], "edges": [{ "from": "a", "to": "b", "label": "calls" }] }',
      },
      validate: (value: unknown) => {
        const errors = diagramGraphErrors(value)
        return errors.length === 0 ? true : errors.join('; ')
      },
    },
  ],
}

const pipeline: Block = {
  slug: 'pipeline',
  labels: { singular: 'Pipeline', plural: 'Pipelines' },
  fields: [
    heading,
    {
      name: 'stages',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'status', type: 'select', required: true, defaultValue: 'planned', options: STAGE_STATUSES },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}

const principles: Block = {
  slug: 'principles',
  labels: { singular: 'Principles', plural: 'Principles' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'statement', type: 'text', required: true },
        { name: 'rationale', type: 'text', admin: { description: 'One line: why.' } },
      ],
    },
  ],
}

const figure: Block = {
  slug: 'figure',
  labels: { singular: 'Figure', plural: 'Figures' },
  fields: [
    heading,
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'caption', type: 'textarea' },
    { name: 'credit', type: 'text' },
    {
      name: 'reconstruction',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Labels the plate "Interface study (reconstruction)".' },
    },
  ],
}

const interfaceStudy: Block = {
  slug: 'interfaceStudy',
  labels: { singular: 'Interface study', plural: 'Interface studies' },
  fields: [
    heading,
    {
      name: 'exhibitKey',
      type: 'text',
      required: true,
      admin: { description: 'The key of an exhibit component, for example axiis-console.' },
    },
    { name: 'caption', type: 'textarea' },
  ],
}

const metrics: Block = {
  slug: 'metrics',
  labels: { singular: 'Metrics', plural: 'Metrics' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      validate: (value: unknown) => {
        const missing = metricsWithoutSource(value)
        return missing.length === 0 ? true : `Every metric needs a source (missing in entry ${missing.join(', ')}).`
      },
      fields: [
        { name: 'value', type: 'number', required: true },
        { name: 'unit', type: 'text' },
        { name: 'label', type: 'text', required: true },
        {
          name: 'source',
          type: 'text',
          required: true,
          admin: { description: 'Required. A URL or a document reference. A metric without a source is never shown.' },
        },
      ],
    },
  ],
}

const evidence: Block = {
  slug: 'evidence',
  labels: { singular: 'Evidence', plural: 'Evidence' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true, admin: { description: 'https:// URL, or a path on this site.' } },
        { name: 'kind', type: 'select', required: true, defaultValue: 'document', options: EVIDENCE_KINDS },
      ],
    },
  ],
}

const timeline: Block = {
  slug: 'timeline',
  labels: { singular: 'Timeline', plural: 'Timelines' },
  fields: [
    heading,
    {
      name: 'entries',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
          admin: { description: 'Orders the entries. Never shown on the public site (ADR-0013).' },
        },
        { name: 'precision', type: 'select', defaultValue: 'month', options: PERIOD_PRECISIONS },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}

// P2-04: how a name or an idea became what it is now. The last stage is the
// current one; superseded names are struck through on the public page.
const lineage: Block = {
  slug: 'lineage',
  labels: { singular: 'Lineage', plural: 'Lineages' },
  fields: [
    heading,
    {
      name: 'stages',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'In order, oldest first. The last stage is shown as the current one.' },
      fields: [
        { name: 'label', type: 'text', admin: { description: 'A short caption, for example "I · A borrowed name".' } },
        { name: 'name', type: 'text', required: true },
        { name: 'superseded', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}

export const EXHIBIT_BLOCKS: Block[] = [
  narrative,
  specimen,
  diagram,
  pipeline,
  principles,
  figure,
  interfaceStudy,
  metrics,
  evidence,
  timeline,
]

/** `lineage`: also offer the lineage block (P2-04: Projects and Notes only). */
export function blocksField(description = 'The exhibit, block by block.', { lineage: withLineage = false } = {}): Field {
  const blocks = withLineage ? [...EXHIBIT_BLOCKS, lineage] : EXHIBIT_BLOCKS
  return { name: 'blocks', type: 'blocks', blocks, admin: { description } }
}
