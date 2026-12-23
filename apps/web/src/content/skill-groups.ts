import { type Option, SKILL_GROUPS } from './options'

// Skills under the CV's five groups (ADR-0019). A skill is stored once and
// may appear in several groups; one in none is listed last, under its own
// heading, so nothing published is ever dropped.

type Grouped = { name: string; groups: string[]; order: number | null }

const REST: Option = { value: 'more', label: 'Also in my projects' }

const byOrder = (a: Grouped, b: Grouped) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.name.localeCompare(b.name)

export function groupSkills<T extends Grouped>(skills: T[]): { value: string; label: string; skills: T[] }[] {
  return [
    ...SKILL_GROUPS.map((group) => ({ ...group, skills: skills.filter((skill) => skill.groups.includes(group.value)).sort(byOrder) })),
    { ...REST, skills: skills.filter((skill) => skill.groups.length === 0).sort(byOrder) },
  ].filter((group) => group.skills.length > 0)
}
