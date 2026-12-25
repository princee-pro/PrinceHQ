import { createHash } from 'node:crypto'

import { APIError, type CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'
import { deskField } from '@/admin/edit-view'
import { FILE_TYPES, FILES_STATIC_DIR, fileType } from '@/content/materials'

/**
 * Files behind the materials (ADR-0024). Never public by themselves: no
 * anonymous read exists. The one way out is /downloads/<material>, which asks
 * the material's own record first.
 */
export const Files: CollectionConfig = {
  slug: 'files',
  labels: { singular: 'File', plural: 'Files' },
  admin: {
    description: 'Notebooks and PDFs. A file is never public by itself: a download offers it, after three checks.',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'filesize', 'updatedAt'],
  },
  access: { read: isLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  // Relative to the working directory of every script (apps/web): files land in
  // apps/web/files/, which Git ignores.
  upload: { staticDir: FILES_STATIC_DIR },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (!req.file) return data
        // A material remembers the fingerprint of the file that was checked, so a file is never swapped underneath it.
        if (operation === 'update') throw new APIError('A file kept here is never replaced. Add the new one as a new file, then choose it in the download and check it again.', 400, null, true)
        if (!fileType(req.file.name)) throw new APIError(`Only these files can be kept here: ${Object.keys(FILE_TYPES).join(', ')}.`, 400, null, true)
        return { ...data, sha256: createHash('sha256').update(req.file.data).digest('hex') }
      },
    ],
  },
  fields: [
    deskField,
    { name: 'note', type: 'textarea', label: 'Notes for yourself (never public)' },
    { name: 'sha256', type: 'text', label: 'Its fingerprint', admin: { readOnly: true, description: 'Worked out here. A download remembers the one it was checked with.' } },
  ],
}
