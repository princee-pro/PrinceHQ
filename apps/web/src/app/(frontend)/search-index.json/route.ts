import { createHash } from 'node:crypto'

import { SEARCH_GROUPS } from '@/content/search-groups'
import { getSearchWords, listSearchIndex } from '@/server/public-data'

// The search palette's index (S1 section 6, ADR-0020, ADR-0027): published,
// public records only. The browser may keep it, and has to ask before every
// use: the answer is "unchanged", without a body, or the new one. So a
// withdrawn record leaves it at the next question, as ADR-0008 R3 requires,
// and an index that did not change is not sent twice. No shared cache keeps it.
export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<Response> {
  const [entries, words] = await Promise.all([listSearchIndex(), getSearchWords()])
  const body = JSON.stringify({ groups: SEARCH_GROUPS, ...words, entries })
  const tag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 27)}"`
  const headers = { 'Cache-Control': 'private, no-cache', ETag: tag, 'X-Content-Type-Options': 'nosniff' }
  // A proxy that compresses may mark the tag as weak.
  const known = (request.headers.get('if-none-match') ?? '').split(',').map((value) => value.trim().replace(/^W\//, ''))
  if (known.includes(tag)) return new Response(null, { status: 304, headers })
  return new Response(body, { headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } })
}
