import { listSearchIndex } from '@/server/public-data'

// The search palette's index (S1 section 6): published, public records only,
// as title, kind, URL and one-line summary. Regenerated like the pages.
export const revalidate = 60

export async function GET(): Promise<Response> {
  const entries = await listSearchIndex()
  return Response.json({ entries }, { headers: { 'X-Content-Type-Options': 'nosniff' } })
}
