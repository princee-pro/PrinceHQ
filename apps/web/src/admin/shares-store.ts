import 'server-only'

import type { Payload } from 'payload'

import { validAddressOf } from '@/content/tours'
import { readShares, type Share, withShare } from '@/content/shares'

// Other words for a shared link (ADR-0045). They live in the site settings, so
// they wait under Publishing like every other change.

export type ShareAnswer = { ok: true; says: string; shares: Share[] } | { ok: false; says: string }

export async function saveShare(payload: Payload, headers: Headers, given: unknown): Promise<ShareAnswer> {
  const { user } = await payload.auth({ headers })
  if (!user) return { ok: false, says: 'Log in first.' }
  const { address, title, sentence } = (given ?? {}) as Record<string, unknown>
  if (validAddressOf(address) !== true || ![title, sentence].every((value) => value === null || typeof value === 'string')) return { ok: false, says: 'That is not a page of this site.' }
  const as = { slug: 'site-settings', user, overrideAccess: false, depth: 0, draft: true } as const
  try {
    const now = readShares((await payload.findGlobal(as)).shares)
    const shares = withShare(now, { address: address as string, title: title as string | null, sentence: sentence as string | null })
    if (JSON.stringify(shares) === JSON.stringify(now)) return { ok: true, says: 'Nothing was new.', shares }
    await payload.updateGlobal({ ...as, data: { shares, _status: 'draft' } })
    return { ok: true, says: 'Saved as a draft of the site settings. Links that are shared change once you publish it.', shares }
  } catch (error) {
    return { ok: false, says: error instanceof Error ? error.message : 'It could not be saved.' }
  }
}
