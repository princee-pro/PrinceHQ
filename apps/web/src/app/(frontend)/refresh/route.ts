import { revalidatePath } from 'next/cache'

import { notePublished } from '@/hooks/published'
import { isSignal, signalSecret } from '@/live/signal'

export const dynamic = 'force-dynamic'

/**
 * The owner published or withdrew something (ADR-0033): every page is read
 * from the database again at its next visit. Without the proof this address
 * does not exist.
 */
export async function POST(request: Request): Promise<Response> {
  if (!isSignal(signalSecret(), request.headers)) return GET()
  notePublished()
  revalidatePath('/', 'layout')
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}

export function GET(): Response {
  return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
}
