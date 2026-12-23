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
