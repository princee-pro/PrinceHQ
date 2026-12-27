import type { CheckboxField, CollectionBeforeChangeHook, CollectionConfig, Field } from 'payload'

import { whileOn } from '@/access'
import { editControls } from '@/admin/edit-view'
import { CHECKS, MATERIAL_KINDS } from '@/content/materials'
import { internalFields, moreSideFields, sideFields, slugField, tabs } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE } from '@/hooks/revalidate'

import { contentCollectionDefaults } from './shared'

const idOf = (value: unknown): unknown => (typeof value === 'object' && value !== null ? (value as { id?: unknown }).id : value)

/**
 * Ties the checks to one exact file. Saving with all three ticked remembers
 * that file's fingerprint, size and name; choosing another file takes the
 * ticks and the download away, so the new one has to be looked at too.
 */
const rememberCheckedFile: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const id = idOf(data.file === undefined ? originalDoc?.file : data.file)
  const file = id === null || id === undefined ? null : await req.payload.findByID({ collection: 'files', id: id as number, depth: 0, req, disableErrors: true })
  const about = { fileName: file?.filename ?? null, fileBytes: file?.filesize ?? null }
  const before: unknown = originalDoc?.checkedSha256
  if (before && before !== file?.sha256) {
    return { ...data, ...about, checkedPrivacy: false, checkedLicence: false, checkedPublication: false, offerDownload: false, checkedSha256: null }
  }
  const checked = { ...originalDoc, ...data }
  return { ...data, ...about, checkedSha256: file && CHECKS.every(({ name }) => checked[name] === true) ? file.sha256 : null }
}

const whatItIs: Field[] = [
  { name: 'summary', type: 'textarea', label: 'In two or three sentences', maxLength: 600 },
  {
    type: 'row',
    fields: [
      { name: 'version', type: 'text', label: 'Version', maxLength: 60, admin: { description: 'For example: Public method edition 0.1' } },
      { name: 'versionDate', type: 'date', label: 'Date of the version', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' }, description: 'Shown as month and year, and used in the citation.' } },
    ],
  },
  {
    name: 'facts',
    label: 'At a glance',
    type: 'array',
    labels: { singular: 'Fact', plural: 'At a glance' },
    fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }] }],
  },
  {
    name: 'contents',
    label: 'What is inside, in order',
    type: 'array',
    labels: { singular: 'Part', plural: 'What is inside, in order' },
    fields: [{ name: 'part', type: 'text', required: true }, { name: 'says', type: 'textarea', admin: { description: 'One sentence: what this part does.' } }],
  },
  { name: 'limits', type: 'array', label: 'What it is not, and what is missing', labels: { singular: 'Limit', plural: 'What it is not, and what is missing' }, fields: [{ name: 'limit', type: 'text', required: true }] },
  { name: 'terms', type: 'textarea', label: 'What a reader may do with it' },
]

const theFile: Field[] = [
  { name: 'file', type: 'upload', label: 'The file', relationTo: 'files', access: whileOn('offerDownload'), admin: { description: 'Stays private until the switch below is on. If you change the file, the three checks start again.' } },
  ...CHECKS.map(({ name, label, asks }): CheckboxField => ({ name, type: 'checkbox', defaultValue: false, label: `${label}. ${asks}` })),
  {
    name: 'offerDownload',
    type: 'checkbox',
    defaultValue: false,
    label: 'Offer it for download',
    admin: { description: 'Your switch. It works only with a file and all three checks, and you can turn it off at any time: the download stops at once.' },
    validate: (value: boolean | null | undefined, { siblingData }: { siblingData: Partial<Record<string, unknown>> }) => {
      if (value !== true) return true
      if (!siblingData.file) return 'Add the file first.'
      return CHECKS.every(({ name }) => siblingData[name] === true) ? true : 'All three checks have to be ticked first.'
    },
  },
  {
    type: 'row',
    admin: { condition: (data) => Boolean(data?.checkedSha256) },
    fields: [
      { name: 'fileName', type: 'text', label: 'Its name', access: whileOn('offerDownload'), admin: { readOnly: true } },
      { name: 'fileBytes', type: 'number', label: 'Its size in bytes', access: whileOn('offerDownload'), admin: { readOnly: true } },
      { name: 'checkedSha256', type: 'text', label: 'Its fingerprint', access: whileOn('offerDownload'), admin: { readOnly: true, description: 'Of the file you checked.' } },
    ],
  },
]

export const Materials: CollectionConfig = {
  slug: 'materials',
  labels: { singular: 'Download', plural: 'Downloads' },
  admin: {
    description: 'A notebook, a document or the CV, presented on a page: what it is, its version, its limits, and the file when you allow it.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'version', 'offerDownload', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: editControls({ collection: 'materials' }) } },
  },
  access: contentCollectionDefaults('materials', () => EVERY_PUBLIC_ROUTE).access,
  versions: contentCollectionDefaults('materials', () => EVERY_PUBLIC_ROUTE).versions,
  hooks: { ...contentCollectionDefaults('materials', () => EVERY_PUBLIC_ROUTE).hooks, beforeChange: [rememberCheckedFile] },
  fields: [
    { name: 'title', type: 'text', label: 'Name', required: true, maxLength: 120 },
    ...sideFields,
    { name: 'kind', type: 'select', label: 'What it is', required: true, defaultValue: 'document', options: MATERIAL_KINDS, admin: { position: 'sidebar' } },
    { name: 'project', type: 'relationship', relationTo: 'projects', admin: { position: 'sidebar', description: 'Preview opens the page of this project.' } },
    slugField(),
    ...moreSideFields,
    tabs([
      { label: 'What it is', fields: whatItIs },
      { label: 'The file', description: 'Whether visitors may take it home. Nothing is offered until you switch it on.', fields: theFile },
      { label: 'For yourself', description: 'Nothing here is ever public.', fields: internalFields },
    ]),
  ],
}
