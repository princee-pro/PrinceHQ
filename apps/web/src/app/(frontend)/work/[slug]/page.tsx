import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { DISCIPLINES, labelFor, PROJECT_STATUSES, PROJECT_TIERS } from '@/content/options'
import { getProjectBySlug, listProjectSlugs } from '@/server/public-data'

import styles from './page.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadProject = cache(getProjectBySlug)

export async function generateStaticParams() {
  const slugs = await listProjectSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await loadProject((await params).slug)
  return project ? { title: project.title, description: project.summary ?? undefined } : {}
}

export default async function ProjectPage({ params }: Props) {
  const project = await loadProject((await params).slug)
  if (!project) notFound()

  // The cover image is not rendered yet: public media needs the
  // eligibility-checking media route (ADR-0008 R3), which comes later.
  return (
    <article className={styles.article}>
      <header className={styles.header}>
        <p className={styles.label}>
          {labelFor(PROJECT_TIERS, project.tier)} · {labelFor(PROJECT_STATUSES, project.status)}
        </p>
        <h1 className={styles.title}>{project.title}</h1>
        {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
      </header>

      {project.body ? (
        <div className={styles.body}>
          <RichText data={project.body as Parameters<typeof RichText>[0]['data']} />
        </div>
      ) : null}

      {project.skills.length > 0 ? (
        <section className={styles.related} aria-labelledby="skills-title">
          <h2 id="skills-title" className={styles.label}>
            Skills
          </h2>
          <ul className={styles.list}>
            {project.skills.map((skill) => (
              <li key={skill.slug}>
                {skill.name} <span className={styles.muted}>({labelFor(DISCIPLINES, skill.discipline)})</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.organizations.length > 0 ? (
        <section className={styles.related} aria-labelledby="organizations-title">
          <h2 id="organizations-title" className={styles.label}>
            Organizations
          </h2>
          <ul className={styles.list}>
            {project.organizations.map((organization) => (
              <li key={organization.name}>{organization.name}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}
