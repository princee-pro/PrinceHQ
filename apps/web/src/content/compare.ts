import { plainList } from './format'

// Projects side by side (S7-D). Pure functions over already-public records.

type Skill = { slug: string; name: string }
export type Comparable = { slug: string; title: string; skills: Skill[]; stack: Skill[] }

export const COMPARE_HREF = '/projects/compare'
export const COMPARE_FIELDS = ['a', 'b', 'c'] as const
export const MOST = COMPARE_FIELDS.length

/** The chosen projects, in the order asked for: known ones only, each once. */
export function chosenFrom<T extends { slug: string }>(all: T[], asked: (string | null)[]): T[] {
  const slugs = [...new Set(asked.filter((slug): slug is string => Boolean(slug)))].slice(0, MOST)
  return slugs.flatMap((slug) => all.find((project) => project.slug === slug) ?? [])
}

/** The project somebody chose more than once, when that left nothing to compare. */
export function askedTwice<T extends { slug: string }>(all: T[], asked: (string | null)[]): T | null {
  const slugs = asked.filter((slug): slug is string => Boolean(slug))
  return slugs.length > 1 && new Set(slugs).size === 1 ? (all.find((project) => project.slug === slugs[0]) ?? null) : null
}

/** Each project's skills, with the ones it shares with another chosen project first and marked. */
export function skillsBeside(projects: Comparable[]): { all: Skill[]; of: Map<string, { shared: Skill[]; own: Skill[] }> } {
  const each = projects.map((project) => ({ slug: project.slug, skills: [...new Map([...project.skills, ...project.stack].map((skill) => [skill.slug, skill])).values()] }))
  const uses = new Map<string, number>()
  for (const { skills } of each) for (const skill of skills) uses.set(skill.slug, (uses.get(skill.slug) ?? 0) + 1)
  const byName = (a: Skill, b: Skill) => a.name.localeCompare(b.name)
  const of = new Map(each.map(({ slug, skills }) => [slug, { shared: skills.filter((skill) => (uses.get(skill.slug) ?? 0) > 1).sort(byName), own: skills.filter((skill) => uses.get(skill.slug) === 1).sort(byName) }]))
  const inAll = projects.length < 2 ? [] : (each[0]?.skills.filter((skill) => uses.get(skill.slug) === projects.length).sort(byName) ?? [])
  return { all: inAll, of }
}

/** One sentence that says what the table is for. */
export function saysTogether(projects: Comparable[]): string {
  const { all, of } = skillsBeside(projects)
  if (all.length > 0) return `${projects.length === 2 ? 'Both' : 'All three'} call on ${plainList(all.map((skill) => skill.name))}.`
  const some = [...new Set([...of.values()].flatMap(({ shared }) => shared.map((skill) => skill.name)))]
  if (some.length > 0) return `No skill is in all three. ${plainList(some)} ${some.length === 1 ? 'is' : 'are each'} in two of them.`
  return 'They share no skill on record. What they have in common is the way I work.'
}

/** The address of a comparison. */
export const compareHref = (slugs: string[]): string => `${COMPARE_HREF}?${slugs.map((slug, at) => `${COMPARE_FIELDS[at]}=${slug}`).join('&')}`
