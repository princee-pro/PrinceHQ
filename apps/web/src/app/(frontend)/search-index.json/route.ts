import { listSearchIndex } from '@/server/public-data'

// The search palette's index (S1 section 6): published, public records only,
// as title, kind, URL and one-line summary. ADR-0008 R3 (S1-V finding 1):
// built from the records eligible at the moment of each request, and stored
// by no browser or shared cache, so a withdrawn record leaves it at once.
export const dynamic = 'force-dynamic'

export async function GET(): Promise<Response> {
  const entries = await listSearchIndex()
  return Response.json({ entries }, { headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
}
