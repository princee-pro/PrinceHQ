import { createHash } from 'node:crypto'

import { APIError, type CollectionConfig } from 'payload'

import { isLoggedIn } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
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
    group: ADMIN_GROUP.system,
    description: 'Files behind the materials: a notebook, a PDF. A file is never public by itself. A material offers it after its three checks.',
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
        if (operation === 'update') throw new APIError('A file kept here is never replaced. Add the new one as a new file, then choose it in the material and check it again.', 400, null, true)
        if (!fileType(req.file.name)) throw new APIError(`Only these files can be kept here: ${Object.keys(FILE_TYPES).join(', ')}.`, 400, null, true)
        return { ...data, sha256: createHash('sha256').update(req.file.data).digest('hex') }
      },
    ],
  },
  fields: [
    { name: 'sha256', type: 'text', admin: { readOnly: true, description: 'The fingerprint of the file. It is worked out here, and a material remembers the one it was checked with.' } },
    { name: 'note', type: 'textarea', admin: { description: 'For yourself. Never public.' } },
  ],
}
