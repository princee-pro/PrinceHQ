import { redirectToWhatsApp } from '@/server/correspondence/channels'

// POST only: a 303 to https://wa.me/<digits>. A GET is answered 405 by
// Next.js, so no GET response ever carries the number (P2-01 section 10).
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<Response> {
  return redirectToWhatsApp(request)
}
