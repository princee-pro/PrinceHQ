// The learning map (S3): courses on the left, the skills they taught in the
// middle, the projects that use those skills on the right. Pure layout: rows
// are evenly spaced, and skills are ordered by the courses that taught them
// so that few lines cross.

export type MapNode = { id: string; label: string; href: string | null; links: string[] }
export type MapLine = { a: string; b: string; y1: number; y2: number }
export type LearningMap = { sources: MapNode[]; skills: MapNode[]; projects: MapNode[]; left: MapLine[]; right: MapLine[] }

type Source = { id: string; title: string; href: string | null; skills: string[] }
type Skill = { slug: string; name: string }
type Project = { slug: string; title: string; href: string; skills: string[] }

const mean = (values: number[]): number => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : Infinity)
/** The middle of row `index` of `count`, on a 0 to 1000 scale. */
export const rowCentre = (index: number, count: number): number => Math.round(((index + 0.5) / count) * 1000)

export function buildLearningMap(allSources: Source[], allSkills: Skill[], allProjects: Project[]): LearningMap {
  const known = new Set(allSkills.map((skill) => skill.slug))
  const sources = allSources.filter((source) => source.skills.some((slug) => known.has(slug)))
  const taught = new Set(sources.flatMap((source) => source.skills))
  const place = (slug: string) => mean(sources.flatMap((source, index) => (source.skills.includes(slug) ? [index] : [])))
  const skills = allSkills
    .filter((skill) => taught.has(skill.slug))
    .sort((a, b) => place(a.slug) - place(b.slug) || a.name.localeCompare(b.name))
  const row = new Map(skills.map((skill, index) => [skill.slug, index]))
  const projectPlace = (project: Project) => mean(project.skills.flatMap((slug) => row.get(slug) ?? []))
  const projects = allProjects
    .filter((project) => project.skills.some((slug) => row.has(slug)))
    .sort((a, b) => projectPlace(a) - projectPlace(b) || a.title.localeCompare(b.title))

  const left = sources.flatMap((source, index) =>
    source.skills.flatMap((slug) => {
      const target = row.get(slug)
      return target === undefined
        ? []
        : [{ a: source.id, b: `s-${slug}`, y1: rowCentre(index, sources.length), y2: rowCentre(target, skills.length) }]
    }),
  )
  const right = projects.flatMap((project, index) =>
    project.skills.flatMap((slug) => {
      const from = row.get(slug)
      return from === undefined
        ? []
        : [{ a: `s-${slug}`, b: `p-${project.slug}`, y1: rowCentre(from, skills.length), y2: rowCentre(index, projects.length) }]
    }),
  )
  const lines = [...left, ...right]
  const linked = (id: string) => lines.flatMap((line) => (line.a === id ? [line.b] : line.b === id ? [line.a] : []))
  // A course also lights the projects its skills reach, and a project its courses.
  const reach = (id: string) => [...new Set(linked(id).flatMap((skill) => [skill, ...linked(skill)]))].filter((other) => other !== id)
  const notSibling = (ids: string[], siblings: Set<string>) => ids.filter((other) => !siblings.has(other))
  const sourceIds = new Set(sources.map((source) => source.id))
  const projectIds = new Set(projects.map((project) => `p-${project.slug}`))
  return {
    sources: sources.map(({ id, title, href }) => ({ id, label: title, href, links: notSibling(reach(id), sourceIds) })),
    skills: skills.map(({ slug, name }) => ({ id: `s-${slug}`, label: name, href: `/skills/${slug}`, links: linked(`s-${slug}`) })),
    projects: projects.map(({ slug, title, href }) => ({ id: `p-${slug}`, label: title, href, links: notSibling(reach(`p-${slug}`), projectIds) })),
    left,
    right,
  }
}
