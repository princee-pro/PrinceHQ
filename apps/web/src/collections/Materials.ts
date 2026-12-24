import type { CheckboxField, CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '@/admin/groups'
import { viewOnSiteControl } from '@/admin/site-path'
import { CHECKS, MATERIAL_KINDS } from '@/content/materials'
import { contentFields, slugField } from '@/fields/content'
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

export const Materials: CollectionConfig = {
  slug: 'materials',
  labels: { singular: 'Material', plural: 'Materials' },
  admin: {
    group: ADMIN_GROUP.exhibits,
    description: 'A notebook, a document or a CV that a page can present: what it is, its version, its limits, and a download when you allow it.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'version', 'offerDownload', 'visibility', '_status'],
    components: { edit: { beforeDocumentControls: [viewOnSiteControl('materials')] } },
  },
  access: contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE).access,
  versions: contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE).versions,
  hooks: { ...contentCollectionDefaults(() => EVERY_PUBLIC_ROUTE).hooks, beforeChange: [rememberCheckedFile] },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    slugField(),
    { name: 'kind', type: 'select', required: true, defaultValue: 'document', options: MATERIAL_KINDS, admin: { position: 'sidebar' } },
    { name: 'project', type: 'relationship', relationTo: 'projects', admin: { position: 'sidebar', description: 'The project it belongs to. Its page is where "Preview" opens.' } },
    { name: 'summary', type: 'textarea', maxLength: 600, admin: { description: 'What it is, in two or three sentences.' } },
    {
      type: 'row',
      fields: [
        { name: 'version', type: 'text', maxLength: 60, admin: { description: 'For example: Public method edition 0.1' } },
        { name: 'versionDate', type: 'date', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' }, description: 'Shown as month and year, and used in the citation.' } },
      ],
    },
    {
      name: 'facts',
      type: 'array',
      labels: { singular: 'Fact', plural: 'At a glance' },
      fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }] }],
    },
    {
      name: 'contents',
      type: 'array',
      labels: { singular: 'Part', plural: 'What is inside, in order' },
      fields: [{ name: 'part', type: 'text', required: true }, { name: 'says', type: 'textarea', admin: { description: 'One sentence: what this part does.' } }],
    },
    { name: 'limits', type: 'array', labels: { singular: 'Limit', plural: 'What it is not, and what is missing' }, fields: [{ name: 'limit', type: 'text', required: true }] },
    { name: 'terms', type: 'textarea', admin: { description: 'What a reader may do with it.' } },
    {
      type: 'collapsible',
      label: 'The file, and whether visitors may download it',
      fields: [
        { name: 'file', type: 'upload', relationTo: 'files', admin: { description: 'Stays private until the switch below is on. If you change the file, the three checks start again.' } },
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
            { name: 'fileName', type: 'text', admin: { readOnly: true } },
            { name: 'fileBytes', type: 'number', admin: { readOnly: true } },
            { name: 'checkedSha256', type: 'text', admin: { readOnly: true, description: 'The fingerprint of the file you checked.' } },
          ],
        },
      ],
    },
    ...contentFields,
  ],
}
