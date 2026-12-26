import { isOwnerAsking } from '@/server/owner'
import { readPublicMediaFile } from '@/server/public-data'

// The public media route (S1 section 5, ADR-0010 D9). The decision lives in
// the public-data module, which checks on every request that a published,
// public field references the image. Every refusal is the same 404, so a
// visitor cannot tell "does not exist" from "not allowed".
export const dynamic = 'force-dynamic'

/** The same ceiling as the pages (ADR-0010 D2): 60 s fresh, at most 300 s in all. */
const CACHE_CONTROL = 'public, max-age=60, s-maxage=60, stale-while-revalidate=240'

function notFound(): Response {
  return new Response('Not found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

export async function GET(request: Request, context: { params: Promise<{ id: string; variant: string }> }): Promise<Response> {
  const { id, variant } = await context.params
  const shown = await readPublicMediaFile(id, variant)
  // On no page yet: only the logged-in owner, on his own address, looking at a preview.
  const file = shown ?? ((await isOwnerAsking(request.headers)) ? await readPublicMediaFile(id, variant, true) : null)
  if (!file) return notFound()
  return new Response(file.body as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': file.contentType,
      'Content-Length': String(file.body.byteLength),
      'Cache-Control': shown ? CACHE_CONTROL : 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline',
    },
  })
}
