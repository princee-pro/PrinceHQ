import type { CollectionConfig } from 'payload'

import { isLoggedIn, readPublicMedia } from '@/access'
import { ADMIN_GROUP } from '@/admin/groups'
import { HERO_SIZES, MEDIA_STATIC_DIR } from '@/content/media'
import { visibilityField } from '@/fields/content'
import { EVERY_PUBLIC_ROUTE, isPublicMedia, revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

const everyRoute = () => EVERY_PUBLIC_ROUTE

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Picture', plural: 'Pictures' },
  admin: {
    group: ADMIN_GROUP.system,
    description: 'Uploaded images. Only files marked public can ever reach the site.',
    useAsTitle: 'alt',
  },
  access: {
    read: readPublicMedia,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  upload: {
    // Relative to the working directory of every script (apps/web), so files
    // land in apps/web/media/, which Git ignores.
    staticDir: MEDIA_STATIC_DIR,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    // Payload stores the original untouched unless an adjustment is set. A
    // resize bound makes sharp re-encode every image, which drops EXIF and
    // other metadata (withMetadata stays off).
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
    withMetadata: false,
    // S1 section 5 (DESIGN.md §7): the hero's widths, as WebP, keeping the
    // image's proportions. A size wider than the original is not created.
    // The public media route (src/app/(frontend)/media) serves them.
    imageSizes: HERO_SIZES.map((size) => ({
      name: size.name,
      width: size.width,
      formatOptions: { format: 'webp' as const, options: { quality: 70, effort: 5 } },
    })),
  },
  fields: [{ name: 'alt', type: 'text', required: true }, visibilityField],
  hooks: {
    afterChange: [revalidateAfterChange(everyRoute, isPublicMedia)],
    afterDelete: [revalidateAfterDelete(everyRoute, isPublicMedia)],
  },
}
