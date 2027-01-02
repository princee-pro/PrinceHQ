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

/**
 * The courses of a programme from the first to the last. Without every date
 * the owner's own order stays. Two finished on one day: the narrower first,
 * because the wider one (a capstone) builds on it.
 */
export function inOrder<C extends Completable & { skills: unknown[] }>(courses: C[]): C[] {
  if (!ordered(courses)) return courses
  return [...courses].sort((a, b) => (a.completedOn ?? '').localeCompare(b.completedOn ?? '') || a.skills.length - b.skills.length || a.title.localeCompare(b.title))
}

type Proven = { verificationUrl: string | null; certificate: unknown }

/**
 * What a visitor can check about a programme, in one short sentence. It says
 * only what is here: a programme without a certificate or a link is never
 * called completed (ADR-0050).
 */
export function proofWords(programme: Proven & { courses: Proven[] }): string {
  const all = [programme, ...programme.courses]
  const linked = all.filter((item) => item.verificationUrl !== null).length
  const shown = all.filter((item) => item.certificate !== null || item.verificationUrl !== null).length
  if (linked > 1) return `${linked} certificates, each with a link to check it`
  if (linked === 1) return 'Certificate, with a link to check it'
  if (shown > 1) return `${shown} certificates to look at`
  if (shown === 1) return 'Certificate to look at'
  return 'Certificate not on this site yet'
}
