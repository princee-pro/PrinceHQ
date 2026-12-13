import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries, type SpecimenFact } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { DepthRuler, ExhibitHeader, Section, TableOfContents } from '@/components/museum'
import { formatPeriod } from '@/content/format'
import { DISCIPLINES, GALLERIES, LAB_STATUSES, labelFor, LINK_KINDS, PROJECT_STATUSES } from '@/content/options'
import { wing, type WingKey } from '@/content/wings'
import { getProjectBySlug, listProjectSlugs, type PublicProject } from '@/server/public-data'

import pages from '../../_components/pages.module.css'
import styles from './page.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadProject = cache(getProjectBySlug)

const WING_OF_GALLERY: Record<PublicProject['gallery'], WingKey> = {
  flagship: 'work',
  collection: 'collections',
  laboratory: 'laboratory',
}

export async function generateStaticParams() {
  const slugs = await listProjectSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await loadProject((await params).slug)
  return project ? { title: project.title, description: project.summary ?? undefined } : {}
}

function projectFacts(project: PublicProject): SpecimenFact[] {
  const facts: SpecimenFact[] = [{ label: 'Status', value: labelFor(PROJECT_STATUSES, project.status) }]
  if (project.gallery === 'laboratory' && project.labStatus) {
    facts.push({ label: 'Stage', value: labelFor(LAB_STATUSES, project.labStatus) })
  }
  if (project.period) facts.push({ label: 'Period', value: formatPeriod(project.period) })
  if (project.role) facts.push({ label: 'Role', value: project.role })
  if (project.discipline.length > 0) {
    facts.push({ label: 'Discipline', value: project.discipline.map((value) => labelFor(DISCIPLINES, value)).join(', ') })
  }
  if (project.stack.length > 0) facts.push({ label: 'Stack', value: project.stack.map((skill) => skill.name).join(', ') })
  return facts
}

export default async function ExhibitPage({ params }: Props) {
  const project = await loadProject((await params).slug)
  if (!project) notFound()

  const room = wing(WING_OF_GALLERY[project.gallery])
  const facts = projectFacts(project)
  const toc = tocEntries(project.blocks)
  const hasSpecimen = project.blocks.some((block) => block.type === 'specimen')

  // The cover image is not rendered yet: public media needs the
  // eligibility-checking media route (ADR-0008 R3, P1-05).
  return (
    <article>
      <DepthRuler trail={[{ label: room.name, href: room.path }, { label: project.title }]} />
      <ExhibitHeader
        label={`${labelFor(GALLERIES, project.gallery)} · ${labelFor(PROJECT_STATUSES, project.status)}`}
        title={project.title}
        lede={project.summary}
      />

      <div className={pages.exhibit}>
        <aside className={pages.exhibitAside} aria-label="About this exhibit">
          <TableOfContents entries={toc} />
          {!hasSpecimen ? (
            <dl className={pages.facts}>
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {project.links.length > 0 ? (
            <ul className={styles.links} aria-label="Links">
              {project.links.map((link) => (
                <li key={link.url}>
                  <span className={pages.meta}>{labelFor(LINK_KINDS, link.kind) || 'Link'}</span>
                  <a href={link.url} rel="noopener noreferrer">
                    {link.label}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </aside>

        <div className={styles.main}>
          {project.body ? <Prose data={project.body} /> : null}
          <ExhibitBlocks blocks={project.blocks} facts={facts} />

          {project.skills.length > 0 ? (
            <Section id="skills-title" title="Skills">
              <ul className={pages.chips}>
                {project.skills.map((skill) => (
                  <li key={skill.slug}>
                    <Link href={`/ask?q=${encodeURIComponent(skill.name)}`}>{skill.name}</Link>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {project.organizations.length > 0 ? (
            <Section id="organizations-title" title="Organisations">
              <ul className={pages.list}>
                {project.organizations.map((organization) => (
                  <li key={organization.name}>
                    {organization.website ? (
                      <a href={organization.website} rel="noopener noreferrer">
                        {organization.name}
                      </a>
                    ) : (
                      organization.name
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </div>
      </div>
    </article>
  )
}
