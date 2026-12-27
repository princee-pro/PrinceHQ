import { drawing, drawingHref } from '@/drawing'

type DrawingProps = {
  name: string
  alt?: string
  className?: string
  /** It is on the first screen. */
  soon?: boolean
  /** It is larger than its place on purpose, and its edge is cut. */
  bleed?: boolean
}

/**
 * A drawing on the page (ADR-0049). It is a picture beside words that say the
 * same, so it is silent for a screen reader unless it is given a text. The
 * browser fetches it when it comes near; its size is known before.
 */
export function Drawing({ name, alt = '', className, soon = false, bleed = false }: DrawingProps) {
  const sheet = drawing(name)
  if (!sheet) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={drawingHref(name)} width={sheet.width} height={sheet.height} alt={alt} loading={soon ? 'eager' : 'lazy'} decoding="async" data-bleed={bleed ? '' : undefined} />
  )
}
