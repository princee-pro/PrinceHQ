import { drawing } from '@/drawing'

/**
 * A drawing as a file (ADR-0049). It is made from its name alone: no record,
 * no session, no database. A name that is none of ours is not found.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const sheet = file.endsWith('.svg') ? drawing(file.slice(0, -4)) : null
  if (!sheet) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
  return new Response(sheet.file, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      // The address carries the edition of the hand, so a browser may keep it.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
