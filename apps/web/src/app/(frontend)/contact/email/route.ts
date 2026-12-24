import { revealEmail } from '@/server/correspondence/channels'

// POST only: a GET is answered 405 by Next.js, so no GET response ever
// carries the address (P2-01 section 10).
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<Response> {
  return revealEmail(request)
}
