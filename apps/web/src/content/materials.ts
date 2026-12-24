import type { Option } from './options'

// Material a visitor can read about and, when the owner allows it, take home
// (ADR-0024). Shared by the collections, the public-data module and the tests:
// no Payload or Next.js imports.

/** Relative to the working directory of every script (apps/web), as Payload resolves it. Git ignores it. */
export const FILES_STATIC_DIR = 'files'

/** What may be offered, by extension: the type is ours, never the uploader's. */
export const FILE_TYPES: Readonly<Record<string, { type: string; name: string }>> = {
  ipynb: { type: 'application/x-ipynb+json', name: 'Jupyter notebook' },
  pdf: { type: 'application/pdf', name: 'PDF' },
  zip: { type: 'application/zip', name: 'ZIP archive' },
  md: { type: 'text/markdown; charset=utf-8', name: 'Markdown' },
  txt: { type: 'text/plain; charset=utf-8', name: 'Text' },
}

export const extensionOf = (filename: string): string => /\.([a-z0-9]{1,8})$/i.exec(filename)?.[1].toLowerCase() ?? ''
export const fileType = (filename: string) => (Object.hasOwn(FILE_TYPES, extensionOf(filename)) ? FILE_TYPES[extensionOf(filename)] : null)

export const MATERIAL_KINDS: Option[] = [
  { label: 'Research notebook', value: 'notebook' },
  { label: 'Document', value: 'document' },
  { label: 'CV', value: 'cv' },
]

/** The three questions that have to be answered with yes before a file can be offered. */
export const CHECKS = [
  { name: 'checkedPrivacy', label: 'Privacy', asks: 'It holds no personal record, no restricted data, no private note, address, key or path.' },
  { name: 'checkedLicence', label: 'Licence', asks: 'Everything in it is mine to share, and it says what others may do with it.' },
  { name: 'checkedPublication', label: 'Fit to publish', asks: 'It claims nothing that has not been shown, and says plainly what it is not.' },
] as const

type Offer = Partial<Record<'offerDownload' | (typeof CHECKS)[number]['name'], unknown>> & { checkedSha256?: unknown }

/** Whether a record allows the file with this fingerprint to be downloaded. */
export const mayDownload = (record: Offer, sha256: unknown): boolean =>
  record.offerDownload === true && CHECKS.every(({ name }) => record[name] === true) && typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256) && record.checkedSha256 === sha256

export const downloadPath = (slug: string): string => `/downloads/${encodeURIComponent(slug)}`

/** 35 733 as "35 KB". */
export function fileSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} bytes`
  return bytes < 1_000_000 ? `${Math.round(bytes / 1000)} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`
}
