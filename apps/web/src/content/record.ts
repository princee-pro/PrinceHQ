// Credentials in the order they were completed. Plain functions: no Payload
// or Next.js imports.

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

/** Whether the order of a programme's courses is known: every one has its completion date. */
export const ordered = (courses: Pick<Completable, 'completedOn'>[]): boolean =>
  courses.length > 0 && courses.every((course) => course.completedOn !== null)
