import type { Block, Field } from 'payload'

import { CHART_KINDS, chartErrors } from '@/content/chart-text'
import { mathErrors } from '@/content/maths'

import { EXHIBIT_BLOCKS, ROOM_BLOCKS } from './exhibit-blocks'

// The parts of a research publication (ADR-0051): text, a formula, a chart
// from an experiment's own output, a table, code, a picture, and something a
// reader can try. Figures and tables are numbered by the page.

const heading: Field = { name: 'heading', type: 'text', label: 'Section title', admin: { description: 'Starts a new section, with a place in the contents. Leave it empty to go on with the section above.' } }

const prose: Block = {
  slug: 'prose',
  labels: { singular: 'Text', plural: 'Texts' },
  fields: [
    heading,
    { name: 'body', type: 'richText', required: true, admin: { description: 'A formula inside a sentence stands between dollar signs: $x^2$. A number in square brackets, [3], leads to that reference.' } },
  ],
}

const equation: Block = {
  slug: 'equation',
  labels: { singular: 'Formula', plural: 'Formulas' },
  fields: [
    { name: 'tex', type: 'textarea', label: 'The formula, in TeX', required: true, validate: (value: unknown) => mathErrors(value) ?? true },
    { name: 'words', type: 'textarea', label: 'What it says, in words', required: true, admin: { description: 'Stands under the formula, for everyone who does not read it.' } },
  ],
}

const chart: Block = {
  slug: 'chart',
  labels: { singular: 'Chart', plural: 'Charts' },
  fields: [
    { name: 'title', type: 'text', label: 'What it shows, in one sentence', required: true },
    { name: 'caption', type: 'textarea', label: 'What a reader needs to know to read it', admin: { description: 'How many repetitions, what the intervals are, what was held fixed.' } },
    {
      type: 'row',
      fields: [
        { name: 'kind', type: 'select', required: true, defaultValue: 'lines', options: [...CHART_KINDS] },
        { name: 'scale', type: 'select', label: 'The scale across', defaultValue: 'linear', options: [{ label: 'Even steps', value: 'linear' }, { label: 'Logarithmic', value: 'log' }], admin: { condition: (_, sibling) => sibling?.kind === 'lines' } },
        { name: 'percent', type: 'checkbox', label: 'The values are shares: show per cent', defaultValue: false },
      ],
    },
    { type: 'row', fields: [{ name: 'xLabel', type: 'text', label: 'Name of the scale across', required: true }, { name: 'yLabel', type: 'text', label: 'Name of the value', required: true }] },
    { type: 'row', fields: [{ name: 'from', type: 'number', label: 'Values begin at' }, { name: 'to', type: 'number', label: 'Values end at' }, { name: 'mark', type: 'number', label: 'Draw a line at' }, { name: 'markLabel', type: 'text', label: 'What that line is' }] },
    { name: 'data', type: 'textarea', label: 'The numbers', required: true, admin: { rows: 10, description: 'One point per line: series, x, y, low, high. Copy them from the experiment’s own output; never type a value by hand.' }, validate: (value: unknown, { siblingData }: { siblingData: Partial<{ kind: string }> }) => chartErrors(value, siblingData?.kind) ?? true },
    { name: 'source', type: 'text', label: 'Where the numbers come from', required: true, admin: { description: 'The file they were read from, for example research/leakage/results.json.' } },
  ],
}

const code: Block = {
  slug: 'code',
  labels: { singular: 'Code', plural: 'Code' },
  fields: [
    { name: 'language', type: 'text', admin: { placeholder: 'Python' } },
    { name: 'code', type: 'textarea', required: true },
    { name: 'caption', type: 'text' },
  ],
}

const callout: Block = {
  slug: 'callout',
  labels: { singular: 'Set apart', plural: 'Set apart' },
  fields: [{ name: 'title', type: 'text' }, { name: 'text', type: 'textarea', required: true }],
}

const kept = (slug: string): Block => {
  const found = [...EXHIBIT_BLOCKS, ...ROOM_BLOCKS].find((block) => block.slug === slug)
  if (!found) throw new Error(`There is no part named ${slug}.`)
  return found
}

export const RESEARCH_BLOCKS: Block[] = [prose, equation, chart, kept('table'), code, callout, kept('figure'), kept('interfaceStudy')]
