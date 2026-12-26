import type { Metadata } from 'next'
import { cache } from 'react'

import { Band, PageOpening, PreviousNext, PutToUse, SkillLinks, learningStyles as styles } from '@/components/learning'
import { putToUse } from '@/content/programme'
import { getLearning } from '@/server/public-data'

import { missing } from '../../../_components/missing'
import { shared } from '../../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string; module: string }> }

const load = cache(getLearning)

export async function generateStaticParams() {
  return (await load()).education.flatMap((entry) =>
    entry.modules.flatMap((module) => (entry.slug && module.slug ? [{ slug: entry.slug, module: module.slug }] : [])),
  )
}

async function find({ params }: Props) {
  const { slug, module: moduleSlug } = await params
  const learning = await load()
  const entry = learning.education.find((item) => item.slug === slug)
  const modules = entry?.modules.filter((module) => module.slug) ?? []
  const index = modules.findIndex((module) => module.slug === moduleSlug)
  return entry && index >= 0 ? { learning, entry, modules, index, subject: modules[index] } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props)
  return found ? shared(`/education/${found.entry.slug}/${found.subject.slug}`, { title: found.entry.institution ? `${found.subject.name}, ${found.entry.institution.name}` : found.subject.name, description: found.subject.summary ?? undefined }) : {}
}

export default async function SubjectPage(props: Props) {
  const found = await find(props)
  if (!found) missing()
  const { learning, entry, modules, index, subject } = found
  const base = `/education/${entry.slug}`
  const taught = new Set(subject.skills.map((skill) => skill.slug))
  // The owner's own links; without any, the projects that call on a skill taught here.
  const named = new Set(subject.projects.map((project) => project.slug))
  const projects = learning.projects.filter((project) => (named.size > 0 ? named.has(project.slug) : project.skills.some((slug) => taught.has(slug))))
  const neighbour = (at: number) => (modules[at] ? { title: modules[at].name, href: `${base}/${modules[at].slug}` } : null)

  return (
    <article>
      <PageOpening
        trail={[
          { label: 'Education', href: '/education' },
          { label: entry.institution?.name ?? entry.title, href: base },
        ]}
        title={subject.name}
        lede={subject.summary}
      />
      {subject.topics.length > 0 ? (
        <Band id="topics-title" title="What it covers" surface="paper">
          <ul className={styles.topics}>
            {subject.topics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </Band>
      ) : null}
      {subject.skills.length > 0 ? (
        <Band id="skills-title" title="Skills it taught" tone="raised">
          <SkillLinks skills={subject.skills} label="Skills it taught" />
        </Band>
      ) : null}
      {projects.length > 0 ? (
        <Band id="projects-title" title="Related independent work" lede="My own projects, not coursework.">
          <PutToUse {...putToUse(projects, subject.skills, named)} />
        </Band>
      ) : null}
      <PreviousNext label="Other subjects" previous={neighbour(index - 1)} next={neighbour(index + 1)} />
    </article>
  )
}
