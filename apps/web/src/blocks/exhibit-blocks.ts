import type { Block, Field } from 'payload'

import { isDiagram } from '@/content/diagram-names'
import { EXHIBIT_NAMES } from '@/content/exhibit-names'
import { diagramGraphErrors, metricsWithoutSource } from '@/content/exhibit-rules'
import { historyErrors } from '@/content/history'
import { LOOKS } from '@/content/looks'
import { DIAGRAM_BASES, EVIDENCE_KINDS, PART_STATES, PERIOD_PRECISIONS, STAGE_STATUSES } from '@/content/options'
import { PARTS, type PartKind } from '@/content/parts'
import { tableErrors } from '@/content/table-text'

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
  admin: { description: 'With a heading, this part gets a place in the contents of the page.' },
}

const narrative: Block = {
  slug: 'narrative',
  labels: { singular: 'Text', plural: 'Texts' },
  fields: [
    heading,
    { name: 'body', type: 'richText', required: true },
    // A large first letter, from an earlier design. Kept so that nothing stored is lost (ADR-0050).
    { name: 'dropCap', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
    { name: 'pullQuote', type: 'textarea', admin: { description: 'Optional quotation set beside the text.' } },
  ],
}

const specimen: Block = {
  slug: 'specimen',
  labels: { singular: 'Data sheet', plural: 'Data sheets' },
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
      name: 'basis',
      type: 'select',
      options: DIAGRAM_BASES,
      admin: { description: 'Printed under the diagram, so a design is never taken for a running system.' },
    },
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
  labels: { singular: 'Steps', plural: 'Steps' },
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
  labels: { singular: 'Picture', plural: 'Pictures' },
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
  labels: { singular: 'Something to try, or a diagram', plural: 'Things to try, and diagrams' },
  fields: [
    heading,
    {
      name: 'exhibitKey',
      type: 'text',
      required: true,
      label: 'Which one',
      admin: { components: { Field: '/admin/components/ExhibitPicker#ExhibitPicker' } },
      validate: (value: string | null | undefined) => (isDiagram(value) || EXHIBIT_NAMES.some((name) => name === value) ? true : `There is no exhibit with this name. Use one of: ${EXHIBIT_NAMES.join(', ')}.`),
    },
    { name: 'caption', type: 'textarea' },
  ],
}

const metrics: Block = {
  slug: 'metrics',
  labels: { singular: 'Numbers', plural: 'Numbers' },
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
          admin: { description: 'Required. The document it comes from. A number without a source is never shown.' },
        },
        {
          type: 'row',
          fields: [
            { name: 'link', type: 'text', label: 'Where a visitor can check it', admin: { description: 'An address they can open. Leave it empty when the document is private: the page then says so.' }, validate: (value: string | null | undefined) => !value || /^https:\/\/[^\s/]+\.[^\s/]+|^\/(?!\/)[\w\-./#]*$/.test(value) || 'A complete https address, or a page of this site.' },
            { name: 'countedOn', type: 'date', label: 'When it was counted' },
          ],
        },
      ],
    },
  ],
}

const evidence: Block = {
  slug: 'evidence',
  labels: { singular: 'Proof', plural: 'Proof' },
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

/** Where a part stands in the picker, and the drawing that shows what it will look like (public/parts). */
const drawn = (block: Block): Block => {
  const picture = { url: `/parts/${block.slug}.svg`, alt: '' }
  const look: Field = {
    name: 'look',
    type: 'text',
    label: 'How it stands on the page',
    admin: { components: { Field: '/admin/components/LookPicker#LookPicker' } },
    validate: (value: string | null | undefined) => (!value || LOOKS.some((one) => one.value === value) ? true : 'Choose one of the four.'),
  }
  return { ...block, fields: [...block.fields, look], admin: { ...block.admin, group: PARTS[block.slug as PartKind].group, images: { thumbnail: picture, icon: picture } } }
}

export const EXHIBIT_BLOCKS: Block[] = [narrative, specimen, diagram, pipeline, principles, figure, interfaceStudy, metrics, evidence, timeline].map(drawn)

// ---------------------------------------------------------------------------
// Blocks of the project rooms (ADR-0021). Offered on Rooms only, so the other
// collections do not grow tables they would never fill.

const layers: Block = {
  slug: 'layers',
  labels: { singular: 'Layers', plural: 'Layers' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Layer', plural: 'Layers, from the top down' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'state', type: 'select', options: PART_STATES, admin: { description: 'How far it has got. Leave it empty when the whole page is about a design.' } },
        { name: 'plain', type: 'textarea', required: true, admin: { description: 'What it does, for someone who has never written code.' } },
        { name: 'technical', type: 'textarea', admin: { description: 'The same thing for an engineer. Opens on request.' } },
        { name: 'refuses', type: 'textarea', admin: { description: 'What it will not do.' } },
      ],
    },
  ],
}

const decisions: Block = {
  slug: 'decisions',
  labels: { singular: 'Decisions', plural: 'Decisions' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Decision', plural: 'Decisions' },
      fields: [
        { name: 'question', type: 'text', required: true, admin: { description: 'What had to be decided, as a question.' } },
        { name: 'choice', type: 'text', required: true },
        { name: 'others', type: 'textarea', admin: { description: 'What else was possible. One per line.' } },
        { name: 'why', type: 'textarea', required: true },
        { name: 'price', type: 'textarea', admin: { description: 'What it costs. Every decision has a price.' } },
      ],
    },
  ],
}

const table: Block = {
  slug: 'table',
  labels: { singular: 'Table', plural: 'Tables' },
  fields: [
    heading,
    { name: 'caption', type: 'text', required: true, admin: { description: 'What the table shows. Read by screen readers.' } },
    {
      name: 'rows',
      type: 'textarea',
      required: true,
      validate: (value: unknown) => tableErrors(value) ?? true,
      admin: { description: 'One row per line, cells separated by |. The first line holds the column names. The first cell of a row names the row.' },
    },
    { name: 'note', type: 'textarea' },
  ],
}

const material: Block = {
  slug: 'material',
  labels: { singular: 'Download', plural: 'Downloads' },
  fields: [
    heading,
    {
      name: 'material',
      type: 'relationship',
      relationTo: 'materials',
      required: true,
      admin: { description: 'Presents it with its version, its contents, its limits and, when you offer it, the download. It shows only while it is published and public.' },
    },
  ],
}

const turns: Block = {
  slug: 'turns',
  labels: { singular: 'Where I changed my mind', plural: 'Where I changed my mind' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Change', plural: 'Changes' },
      fields: [
        { name: 'before', type: 'textarea', required: true, admin: { description: 'What you thought first.' } },
        { name: 'happened', type: 'textarea', required: true, admin: { description: 'What happened.' } },
        { name: 'after', type: 'textarea', required: true, admin: { description: 'What you do now.' } },
      ],
    },
  ],
}

const history: Block = {
  slug: 'history',
  labels: { singular: 'How it changed', plural: 'How it changed' },
  fields: [
    heading,
    { name: 'basis', type: 'text', label: 'What this is read from', required: true, admin: { description: 'The releases, the reports, the repository. Visitors see it below the drawing.' } },
    {
      name: 'steps',
      type: 'array',
      label: 'Steps, the first version first',
      required: true,
      minRows: 2,
      maxRows: 8,
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        { name: 'name', type: 'text', label: 'Its name', required: true, maxLength: 60 },
        { name: 'was', type: 'textarea', label: 'What it was then', required: true },
        { name: 'changed', type: 'textarea', label: 'What changed, and why', admin: { description: 'For every step but the first.' } },
      ],
    },
    {
      name: 'parts',
      type: 'array',
      label: 'The parts of it',
      labels: { singular: 'Part', plural: 'Parts' },
      admin: { description: 'Each is one line of the drawing: when it came, when it changed, when it went.' },
      validate: (parts: unknown, { siblingData }: { siblingData: unknown }) => historyErrors((siblingData as { steps?: unknown })?.steps, parts),
      fields: [
        { name: 'name', type: 'text', label: 'Its name', required: true, maxLength: 60 },
        {
          type: 'row',
          fields: [
            { name: 'first', type: 'number', label: 'Came with step', required: true, min: 1, max: 8 },
            { name: 'turns', type: 'text', label: 'Changed at steps', admin: { placeholder: '3, 5' } },
            { name: 'last', type: 'number', label: 'Last step it was there', min: 1, max: 8, admin: { description: 'Empty: it is still there.' } },
          ],
        },
      ],
    },
  ],
}

const questions: Block = {
  slug: 'questions',
  labels: { singular: 'Ask me about this', plural: 'Ask me about this' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Question', plural: 'Questions' },
      fields: [
        { name: 'question', type: 'text', required: true, admin: { description: 'As an engineer would ask it in an interview.' } },
        { name: 'answer', type: 'textarea', required: true, admin: { description: 'Your short answer. It opens on request.' } },
      ],
    },
  ],
}

const standings: Block = {
  slug: 'standings',
  labels: { singular: 'Where it stands', plural: 'Where it stands' },
  fields: [
    heading,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Part', plural: 'Parts' },
      fields: [
        { name: 'part', type: 'text', required: true },
        { name: 'state', type: 'select', required: true, defaultValue: 'planned', options: PART_STATES },
        { name: 'note', type: 'textarea', admin: { description: 'What exactly works, or what is missing.' } },
      ],
    },
  ],
}

export const ROOM_BLOCKS: Block[] = [...EXHIBIT_BLOCKS, ...[layers, decisions, table, standings, material, turns, history, questions].map(drawn)]

export function blocksField(description = 'The page, part by part.', blocks: Block[] = EXHIBIT_BLOCKS): Field {
  return { name: 'blocks', type: 'blocks', label: 'Parts of the page', labels: { singular: 'Part', plural: 'Parts' }, blocks, admin: { description, components: { afterInput: ['/admin/components/Parts#PartButtons'] } } }
}
