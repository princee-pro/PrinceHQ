import { SEARCH_GROUPS } from '@/content/search-groups'
import { getSearchWords, listSearchIndex } from '@/server/public-data'

// The search palette's index (S1 section 6, ADR-0020): published, public
// records only. ADR-0008 R3 (S1-V finding 1): built from the records eligible
// at the moment of each request, and stored by no browser or shared cache, so
// a withdrawn record leaves it at once.
export const dynamic = 'force-dynamic'

export async function GET(): Promise<Response> {
  const [entries, words] = await Promise.all([listSearchIndex(), getSearchWords()])
  return Response.json({ groups: SEARCH_GROUPS, ...words, entries }, { headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
}
