// Public media (S1 section 5, ADR-0010 D9): the upload folder, the hero
// sizes and the image types the public media route may serve. Plain data
// shared by the Media collection and the public-data module: no Payload or
// Next.js imports.

/** Relative to the working directory of every script (apps/web), as Payload resolves it. */
export const MEDIA_STATIC_DIR = 'media'

/** The hero's widths (DESIGN.md §7), each re-encoded as WebP. */
export const HERO_SIZES = [
  { name: 'hero-390', width: 390 },
  { name: 'hero-768', width: 768 },
  { name: 'hero-1440', width: 1440 },
  { name: 'hero-1920', width: 1920 },
] as const

export type HeroSize = (typeof HERO_SIZES)[number]['name']
export type MediaVariant = 'original' | HeroSize

export const MEDIA_VARIANTS: readonly MediaVariant[] = ['original', ...HERO_SIZES.map((size) => size.name)]

export const isMediaVariant = (value: unknown): value is MediaVariant => MEDIA_VARIANTS.includes(value as MediaVariant)

/** The only types the route serves, with their Content-Type. */
export const SERVABLE_TYPES: ReadonlySet<string> = new Set(['image/avif', 'image/webp', 'image/jpeg', 'image/png'])

/** The public URL of one variant of a media item: never Payload's /api path. */
export const mediaPath = (id: number, variant: MediaVariant): string => `/media/${id}/${variant}`
