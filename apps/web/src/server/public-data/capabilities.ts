import 'server-only'

import { DISCIPLINES } from '@/content/options'

import { assertPublic } from './eligibility'
import { listProjects } from './projects'
import { listSkills } from './record'
import { ANONYMOUS, DEPTH, ELIGIBILITY_FIELDS, LIST_LIMIT, payloadClient, type PublicSkill, SKILL_SELECT, text, toSkills } from './values'

// The homepage's capability map (S1 section 7): derived from the published
// skills and the six disciplines, never typed in by hand. A discipline is a
// capability when at least one published, public project or credential
// supports it: a project through its disciplines or its skills, a credential
// through its skills.

export type PublicCapabilityLink = { title: string; href: string }

export type PublicCapability = {
  discipline: string
  label: string
  skills: string[]
  projects: PublicCapabilityLink[]
  credentials: PublicCapabilityLink[]
}

type CredentialSupport = { title: string; href: string; skills: PublicSkill[] }

async function listCredentialSupport(): Promise<CredentialSupport[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'credentials',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'title',
    select: { title: true, slug: true, exhibit: true, skills: true, ...ELIGIBILITY_FIELDS },
    populate: { skills: SKILL_SELECT },
  })
  return result.docs.map((doc) => {
    const record = assertPublic(doc, 'credential')
    const slug = text(record.slug)
    return {
      title: String(record.title),
      href: record.exhibit === true && slug ? `/credentials/${slug}` : '/credentials',
      skills: toSkills(record.skills),
    }
  })
}

export async function listCapabilities(): Promise<PublicCapability[]> {
  const [skills, projects, credentials] = await Promise.all([listSkills(), listProjects(), listCredentialSupport()])
  return DISCIPLINES.flatMap(({ value: discipline, label }) => {
    const inDiscipline = (list: PublicSkill[]) => list.some((skill) => skill.discipline === discipline)
    const supportingProjects = projects
      .filter((project) => project.discipline.includes(discipline) || inDiscipline(project.skills))
      .map((project) => ({ title: project.title, href: `/projects/${project.slug}` }))
    const supportingCredentials = credentials
      .filter((credential) => inDiscipline(credential.skills))
      .map(({ title, href }) => ({ title, href }))
    if (supportingProjects.length === 0 && supportingCredentials.length === 0) return []
    return [
      {
        discipline,
        label,
        skills: skills.filter((skill) => skill.kind === 'skill' && skill.discipline === discipline).map((skill) => skill.name),
        projects: supportingProjects,
        credentials: supportingCredentials,
      },
    ]
  })
}
