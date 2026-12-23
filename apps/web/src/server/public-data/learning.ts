import 'server-only'

import { byCompletion } from '@/content/record'

import { listCredentialsGrouped, type PublicCredential, type PublicProgram } from './credentials'
import { listHomeProjects } from './projects'
import { listEducation, listSkills, type PublicEducation } from './record'
import type { PublicSkill } from './values'

// Education and skills (S3). Everything here is derived from relationships
// the owner recorded: a course or subject lists the skills it taught, a
// project lists the skills it uses. Nothing is typed in by hand or guessed,
// and every record already passed assertPublic in its own list function.

export type LearningRef = { title: string; href: string | null }
/** A course, programme or subject that taught a skill, with what it covered. */
export type LearningSource = LearningRef & { id: string; from: string | null; topics: string[]; skills: string[] }
export type LearningProject = { title: string; href: string; slug: string; summary: string | null; stateNote: string | null; skills: string[] }
export type SkillEvidence = { skill: PublicSkill; learnedIn: LearningSource[]; usedIn: LearningProject[] }

export type Learning = {
  education: PublicEducation[]
  /** Programmes with their courses in the order they were completed. */
  programmes: PublicProgram[]
  standalone: PublicCredential[]
  sources: LearningSource[]
  projects: LearningProject[]
  skills: SkillEvidence[]
}

export const credentialHref = (credential: { slug: string | null; exhibit: boolean }): string | null =>
  credential.exhibit && credential.slug ? `/archive/${credential.slug}` : null

const credentialSource = (credential: PublicCredential, from: string | null): LearningSource => ({
  id: `c${credential.id}`,
  title: credential.title,
  href: credentialHref(credential),
  from,
  topics: credential.syllabus,
  skills: credential.skills.map((skill) => skill.slug),
})

export async function getLearning(): Promise<Learning> {
  const [education, grouped, projectList, skillList] = await Promise.all([
    listEducation(),
    listCredentialsGrouped(),
    listHomeProjects(),
    listSkills(),
  ])
  const programmes = grouped.programs
    .map((programme) => ({ ...programme, courses: [...programme.courses].sort(byCompletion).reverse() }))
    .sort((a, b) => b.courses.length - a.courses.length || a.title.localeCompare(b.title))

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
    href: `/work/${project.slug}`,
    slug: project.slug,
    summary: project.summary,
    stateNote: project.stateNote,
    skills: [...new Set([...project.skills, ...project.stack].map((skill) => skill.slug))],
  }))
  const skills = skillList.map((skill) => ({
    skill,
    learnedIn: sources.filter((source) => source.skills.includes(skill.slug)),
    usedIn: projects.filter((project) => project.skills.includes(skill.slug)),
  }))
  return { education, programmes, standalone: grouped.standalone, sources, projects, skills }
}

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
