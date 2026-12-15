// The Record of background (P2-03 section 2, ADR-0013). Plain functions: no
// Payload or Next.js imports. Education, work and projects carry no dates in
// public; only credentials keep their completion date.

type Completable = { completedOn: string | null; title: string }

/**
 * Credentials by completion date: in-progress credentials (no completion
 * date) first, then the most recently completed. Ties go by title.
 */
export function byCompletion(a: Completable, b: Completable): number {
  if (a.completedOn !== b.completedOn) {
    if (a.completedOn === null) return -1
    if (b.completedOn === null) return 1
    return b.completedOn.localeCompare(a.completedOn)
  }
  return a.title.localeCompare(b.title)
}

/** Programmes by completion date, each with its courses by completion date. */
export function programmesByCompletion<C extends Completable, P extends Completable & { courses: C[] }>(programmes: P[]): P[] {
  return [...programmes].sort(byCompletion).map((programme) => ({ ...programme, courses: [...programme.courses].sort(byCompletion) }))
}
