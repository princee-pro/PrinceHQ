import 'server-only'

import { byPeriod, type Period } from '@/content/format'
import { standing } from '@/content/projects'
import { inOrder } from '@/content/record'

import { listCredentialsGrouped, type PublicCredential, type PublicProgram } from './credentials'
import { listHomeProjects } from './projects'
import { listEducation, listExperience, listSkills, type PublicEducation, type PublicStudy, studiesOf } from './record'
import type { PublicSkill } from './values'

// Education and skills (S3). Everything here is derived from relationships
// the owner recorded: a course or subject lists the skills it taught, a
// project lists the skills it uses. Nothing is typed in by hand or guessed,
// and every record already passed assertPublic in its own list function.

export type LearningRef = { title: string; href: string | null }
/** A course, programme or subject that taught a skill, with what it covered. */
export type LearningSource = LearningRef & { id: string; from: string | null; topics: string[]; skills: string[] }
export type LearningProject = { title: string; href: string; slug: string; summary: string | null; stateNote: string | null; skills: string[]; /** False for a design study: a design uses nothing yet. */ built: boolean }
export type SkillEvidence = { skill: PublicSkill; learnedIn: LearningSource[]; usedIn: LearningProject[]; practisedAt: LearningRole[] }
/** A role whose record lists the skill. */
export type LearningRole = { title: string; href: string | null; from: string | null; period: Period | null }

export type Learning = {
  education: PublicEducation[]
  /** The Education list: schools, and the programmes the owner also lists there. */
  studies: PublicStudy[]
  /** Programmes with their courses in the order they were completed. */
  programmes: PublicProgram[]
  standalone: PublicCredential[]
  sources: LearningSource[]
  projects: LearningProject[]
  /** Projects and roles together: everywhere a skill is put to use, for the connection maps. */
  uses: { slug: string; title: string; href: string | null; skills: string[] }[]
  skills: SkillEvidence[]
}

export const credentialHref = (credential: { slug: string | null; exhibit: boolean }): string | null =>
  credential.exhibit && credential.slug ? `/credentials/${credential.slug}` : null

const credentialSource = (credential: PublicCredential, from: string | null): LearningSource => ({
  id: `c${credential.id}`,
  title: credential.title,
  href: credentialHref(credential),
  from,
  topics: credential.syllabus,
  skills: credential.skills.map((skill) => skill.slug),
})

export async function getLearning(): Promise<Learning> {
  const [education, experience, grouped, projectList, skillList] = await Promise.all([
    listEducation(),
    listExperience(),
    listCredentialsGrouped(),
    listHomeProjects(),
    listSkills(),
  ])
  const programmes = grouped.programs
    .map((programme) => ({ ...programme, courses: inOrder(programme.courses) }))
    .sort((a, b) => byPeriod(a.period, b.period) || b.courses.length - a.courses.length || a.title.localeCompare(b.title))

  const sources: LearningSource[] = [
    ...education.flatMap((entry, i) =>
      entry.modules.map((module, j) => ({
        id: `m${i}-${j}`,
        title: module.name,
        href: entry.slug && module.slug ? `/education/${entry.slug}/${module.slug}` : null,
        from: entry.institution?.name ?? entry.title,
        topics: module.topics,
        skills: module.skills.map((skill) => skill.slug),
      })),
    ),
    // A programme speaks for itself only when its courses are not listed.
    ...programmes.flatMap((programme) =>
      programme.courses.length > 0
        ? programme.courses.map((course) => credentialSource(course, programme.title))
        : [credentialSource(programme, programme.issuer?.name ?? null)],
    ),
    ...grouped.standalone.map((credential) => credentialSource(credential, credential.issuer?.name ?? null)),
  ]
  const projects: LearningProject[] = projectList.map((project) => ({
    title: project.title,
    href: `/projects/${project.slug}`,
    slug: project.slug,
    summary: project.summary,
    stateNote: standing(project),
    skills: [...new Set([...project.skills, ...project.stack].map((skill) => skill.slug))],
    built: project.nature !== 'design-study',
  }))
  const skills = skillList.map((skill) => ({
    skill,
    learnedIn: sources.filter((source) => source.skills.includes(skill.slug)),
    usedIn: projects.filter((project) => project.skills.includes(skill.slug)),
    practisedAt: experience
      .filter((entry) => entry.stack.some((used) => used.slug === skill.slug))
      .map((entry) => ({ title: entry.role, href: entry.slug ? `/experience/${entry.slug}` : null, from: entry.organization?.name ?? null, period: entry.period })),
  }))
  const uses = [
    ...projects.map(({ slug, title, href, built, skills: needed }) => ({ slug, title: built ? title : `${title} (design)`, href, skills: needed })),
    ...experience.map((entry, index) => ({
      slug: `role-${entry.slug ?? index}`,
      title: entry.organization?.name ? `${entry.organization.name} (role)` : entry.role,
      href: entry.slug ? `/experience/${entry.slug}` : null,
      skills: entry.stack.map((skill) => skill.slug),
    })),
  ]
  return { education, studies: studiesOf(education, programmes), programmes, standalone: grouped.standalone, sources, projects, uses, skills }
}

/** A skill gets a page once something shows it: a course, a role or a project. */
export const hasEvidence = ({ learnedIn, usedIn, practisedAt }: SkillEvidence): boolean =>
  learnedIn.length + usedIn.length + practisedAt.length > 0

/** Skills that share a course, subject or project with this one, the closest first. */
export function relatedSkills(learning: Learning, slug: string, limit = 8): PublicSkill[] {
  const shared = new Map<string, number>()
  for (const group of [...learning.sources, ...learning.projects]) {
    if (!group.skills.includes(slug)) continue
    for (const other of group.skills) if (other !== slug) shared.set(other, (shared.get(other) ?? 0) + 1)
  }
  return learning.skills
    .flatMap(({ skill }) => (shared.has(skill.slug) ? [skill] : []))
    .sort((a, b) => (shared.get(b.slug) ?? 0) - (shared.get(a.slug) ?? 0) || a.name.localeCompare(b.name))
    .slice(0, limit)
}
