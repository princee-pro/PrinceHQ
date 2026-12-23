import 'server-only'

import { redirect } from 'next/navigation'

/**
 * For an address under a record's section that holds nothing public. A thrown
 * notFound() is drawn by the browser, which the public policy forbids, so the
 * visitor saw a blank page (S2 report). This sends them to an address no
 * route matches, which answers 404 with the designed page. A private record
 * and one that does not exist get exactly the same answer.
 */
export function missing(): never {
  redirect('/not-found')
}
