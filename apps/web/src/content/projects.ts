import { labelFor, PROJECT_NATURES, PROJECT_STATUSES } from './options'

// What the public pages say about a project's kind and state (ADR-0019).

type Standing = { nature: string | null; stateNote: string | null; status: string | null }

/** Where it stands: the owner's own words, else the status, else nothing. */
export const stateOf = ({ stateNote, status }: Pick<Standing, 'stateNote' | 'status'>): string | null =>
  stateNote ?? (labelFor(PROJECT_STATUSES, status) || null)

/** "Design study", or "Independent engineering. Local release candidate, not yet live." */
export function standing(project: Standing): string | null {
  const parts = [labelFor(PROJECT_NATURES, project.nature), stateOf(project)].filter(Boolean)
  return parts.length > 0 ? parts.join('. ') : null
}

type Linked = { slug: string; title: string; skills: { slug: string; name: string }[] }

/**
 * What to read after a project (ADR-0020), with the reason: the owner's own
 * choice first, then the projects that call on the most of the same skills.
 */
export function readNext<T extends Linked>(project: Linked, all: T[], chosen: string[], limit = 3): { project: T; shared: string[] }[] {
  const own = new Set(project.skills.map((skill) => skill.slug))
  const others = all
    .filter((other) => other.slug !== project.slug)
    .map((other) => ({ project: other, shared: other.skills.filter((skill) => own.has(skill.slug)).map((skill) => skill.name) }))
  const picked = chosen.flatMap((slug) => others.find((other) => other.project.slug === slug) ?? [])
  const rest = others.filter((other) => other.shared.length > 1 && !picked.includes(other)).sort((a, b) => b.shared.length - a.shared.length)
  return [...picked, ...rest].slice(0, limit)
}
