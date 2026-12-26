import { ordered } from './record'

// What a programme's page says beyond its list of courses. All of it follows
// from what each course records: its skills and the day it was finished.

type Skill = { slug: string; name: string }
type Course = { id: number | string; title: string; completedOn: string | null; skills: Skill[] }

export type Step<C extends Course = Course> = { course: C; /** Skills no earlier course of the programme had. */ adds: Skill[]; /** Skills it came back to. */ again: Skill[]; /** Skills met so far, this course included. */ sofar: number }

/**
 * The courses as steps. Only an order that is known can say what was new:
 * without the dates every skill counts as the course's own, and nothing is
 * said to come back.
 */
export function stepsOf<C extends Course>(courses: C[]): Step<C>[] {
  const known = ordered(courses)
  const met = new Set<string>()
  return courses.map((course) => {
    const again = known ? course.skills.filter((skill) => met.has(skill.slug)) : []
    const adds = course.skills.filter((skill) => !again.includes(skill))
    for (const skill of course.skills) met.add(skill.slug)
    return { course, adds, again, sofar: met.size }
  })
}

type Use = { slug: string; skills: string[]; built: boolean }

/** The projects that call on something taught here, the ones that share the most first, and apart from them the designs that are not built. */
export function putToUse<P extends Use>(projects: P[], taught: Skill[], named: Set<string> = new Set()): { built: { project: P; shared: Skill[] }[]; designs: { project: P; shared: Skill[] }[] } {
  const found = projects
    .map((project) => ({ project, shared: taught.filter((skill) => project.skills.includes(skill.slug)) }))
    .filter(({ project, shared }) => named.has(project.slug) || shared.length > 0)
    .sort((a, b) => Number(named.has(b.project.slug)) - Number(named.has(a.project.slug)) || b.shared.length - a.shared.length)
  return { built: found.filter(({ project }) => project.built), designs: found.filter(({ project }) => !project.built) }
}

const DAY = 86_400_000

export type Climb = { points: { x: number; y: number; adds: number }[]; months: { x: number; label: string }[] }

/** The steps on a sheet: across by the day each course was finished, up by the skills met so far. Null without dates or with fewer than four courses. */
export function climbOf(courses: Course[], width: number, height: number): Climb | null {
  if (courses.length < 4 || !ordered(courses)) return null
  const steps = stepsOf(courses)
  const days = steps.map(({ course }) => Date.parse(`${course.completedOn?.slice(0, 10)}T00:00:00Z`) / DAY)
  const [first, last] = [Math.min(...days), Math.max(...days)]
  const top = steps[steps.length - 1].sofar
  if (last === first || top === 0) return null
  const x = (day: number) => ((day - first) / (last - first)) * width
  const months: Climb['months'] = []
  const month = new Date(first * DAY)
  for (month.setUTCDate(1), month.setUTCMonth(month.getUTCMonth() + 1); month.getTime() / DAY <= last; month.setUTCMonth(month.getUTCMonth() + 1)) {
    months.push({ x: x(month.getTime() / DAY), label: month.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) })
  }
  return { points: steps.map(({ adds, sofar }, index) => ({ x: x(days[index]), y: height - (sofar / top) * height, adds: adds.length })), months }
}
