// A small fixed-window rate limiter for the Correspondence endpoints
// (P2-01 sections 1 and 10). In memory, per server process: enough for one
// origin server; a shared store is needed only if the site ever runs on many
// instances. No dependency, no I/O.

export type RateLimiter = {
  /** Records one attempt for `key` and says whether it is allowed. */
  take(key: string, now?: number): boolean
  reset(): void
}

export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }): RateLimiter {
  const windows = new Map<string, { start: number; count: number }>()
  return {
    take(key, now = Date.now()) {
      const current = windows.get(key)
      if (!current || now - current.start >= windowMs) {
        windows.set(key, { start: now, count: 1 })
        // Forget expired windows now and then, so the map stays small.
        if (windows.size > 10_000) {
          for (const [entry, window] of windows) if (now - window.start >= windowMs) windows.delete(entry)
        }
        return true
      }
      current.count += 1
      return current.count <= limit
    },
    reset() {
      windows.clear()
    },
  }
}

/** One policy for the inquiry form and both contact reveals: 5 attempts per client per 10 minutes, per endpoint. */
export const CORRESPONDENCE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 }

/**
 * And one for everybody together. The address a request says it comes from can
 * be invented where no trusted proxy sets it, so a program could pretend to be
 * a new visitor each time. This is what it can take in all.
 */
export const EVERYBODY_LIMIT = { limit: 60, windowMs: 10 * 60 * 1000 }

export type CorrespondenceBucket = 'inquiry' | 'email' | 'whatsapp'

const limiters: Record<CorrespondenceBucket, RateLimiter> = {
  inquiry: createRateLimiter(CORRESPONDENCE_LIMIT),
  email: createRateLimiter(CORRESPONDENCE_LIMIT),
  whatsapp: createRateLimiter(CORRESPONDENCE_LIMIT),
}

const everybody: Record<CorrespondenceBucket, RateLimiter> = {
  inquiry: createRateLimiter(EVERYBODY_LIMIT),
  email: createRateLimiter(EVERYBODY_LIMIT),
  whatsapp: createRateLimiter(EVERYBODY_LIMIT),
}

export function allowCorrespondence(bucket: CorrespondenceBucket, clientKey: string): boolean {
  // The visitor's own limit first: one who has used it up takes nothing from the others.
  return limiters[bucket].take(clientKey) && everybody[bucket].take('everybody')
}

/** For tests only. */
export function resetCorrespondenceLimits(): void {
  for (const limiter of [...Object.values(limiters), ...Object.values(everybody)]) limiter.reset()
}

/** The client's address as the server saw it: the first X-Forwarded-For hop, else X-Real-IP. */
export function clientKeyFrom(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown'
}
