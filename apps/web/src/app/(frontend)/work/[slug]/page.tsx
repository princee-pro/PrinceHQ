import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries, type SpecimenFact } from '@/components/blocks/ExhibitBlocks'
import { Prose } from '@/components/blocks/Prose'
import { Emblem } from '@/components/strata/Emblem'
import { Trail, trailTo } from '@/components/strata/Frame'
import ui from '@/components/strata/ui.module.css'
import { catalogueNumber } from '@/content/climate'
import { DISCIPLINES, GALLERIES, LAB_STATUSES, labelFor, LINK_KINDS, PROJECT_STATUSES } from '@/content/options'
import type { WingKey } from '@/content/wings'
import { getProjectBySlug, listFlagships, listProjectSlugs, type PublicBlock, type PublicProject } from '@/server/public-data'

import { PageFrame } from '../../_components/frame'
import styles from './page.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadProject = cache(getProjectBySlug)

const WING_OF_GALLERY: Record<PublicProject['gallery'], WingKey> = {
  flagship: 'work',
  collection: 'collections',
  laboratory: 'laboratory',
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

export async function generateStaticParams() {
  const slugs = await listProjectSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await loadProject((await params).slug)
  return project ? { title: project.title, description: project.summary ?? undefined } : {}
}

/** The record's own facts, for a specimen block in the body (status, stage, role, discipline, stack; never a period). */
function projectFacts(project: PublicProject): SpecimenFact[] {
  const facts: SpecimenFact[] = [{ label: 'Status', value: labelFor(PROJECT_STATUSES, project.status) }]
  if (project.gallery === 'laboratory' && project.labStatus) {
    facts.push({ label: 'Stage', value: labelFor(LAB_STATUSES, project.labStatus) })
  }
  if (project.role) facts.push({ label: 'Role', value: project.role })
  if (project.discipline.length > 0) {
    facts.push({ label: 'Discipline', value: project.discipline.map((value) => labelFor(DISCIPLINES, value)).join(', ') })
  }
  if (project.stack.length > 0) facts.push({ label: 'Medium', value: project.stack.map((skill) => skill.name).join(' · ') })
  return facts
}

type Specimen = Extract<PublicBlock, { type: 'specimen' }>

export default async function GalleryPage({ params }: Props) {
  const project = await loadProject((await params).slug)
  if (!project) notFound()

  const roomKey = WING_OF_GALLERY[project.gallery]
  const flagships = project.gallery === 'flagship' ? await listFlagships() : []
  const position = flagships.findIndex((flagship) => flagship.slug === project.slug)
  const next = flagships.length > 1 && position >= 0 ? flagships[(position + 1) % flagships.length] : null

  // The first specimen block is the gallery's placard, in the hero; the rest of the blocks fill the gallery.
  const specimen = project.blocks.find((block): block is Specimen => block.type === 'specimen') ?? null
  const blocks = project.blocks.filter((block) => block !== specimen)
  const catalogue =
    position >= 0 ? flagships[position].catalogue : specimen?.specimenId ? catalogueNumber(specimen.specimenId, 0) : null
  const facts = projectFacts(project)
  const toc = tocEntries(blocks)
  const statusLabel = labelFor(PROJECT_STATUSES, project.status)

  // The placard: the specimen's rows, the facts the record holds (when no
  // specimen block lists them), the stack as "Medium", and the links.
  const placardRows: SpecimenFact[] = specimen
    ? [...specimen.rows, ...facts.filter((fact) => fact.label === 'Medium')]
    : facts.filter((fact) => fact.label !== 'Status')

  // The cover image is not rendered yet: public media needs the
  // eligibility-checking media route (ADR-0008 R3, P1-05).
  // A gallery with no wall text, block, skill or organisation goes straight from its hero to the next vault.
  const hasBody = Boolean(project.body) || blocks.length > 0 || project.skills.length > 0 || project.organizations.length > 0

  return (
    <PageFrame wing={roomKey} page={project.title} climate={project.climate}>
      <article>
        <header className={styles.hero}>
          <div className={ui.wrap}>
            <Trail crumbs={trailTo(roomKey, project.title)} />
            <div className={styles.heroGrid}>
              <div className={styles.heroText}>
                <p className={cx(ui.kicker, ui.live)}>
                  {[catalogue, labelFor(GALLERIES, project.gallery), statusLabel].filter(Boolean).join(' · ')}
                </p>
                <h1 className={ui.h1} data-long={project.title.length > 12 ? '' : undefined}>
                  {project.title}
                </h1>
                {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
              </div>
              <div className={styles.heroAside}>
                <Emblem climate={project.climate} size="large" />
                {placardRows.length > 0 || project.links.length > 0 ? (
                  <dl className={cx(ui.placard, styles.placard)}>
                    {placardRows.map((row) => (
                      <div key={`${row.label}-${row.value}`}>
                        <dt>{row.label}</dt>
                        <dd className={row.label === 'Medium' ? styles.medium : undefined}>{row.value}</dd>
                      </div>
                    ))}
                    {project.links.map((link) => (
                      <div key={link.url}>
                        <dt>{labelFor(LINK_KINDS, link.kind) || 'Link'}</dt>
                        <dd>
                          <a className={styles.placardLink} href={link.url} rel="noopener noreferrer">
                            {link.label}
                            <span aria-hidden="true"> ↗</span>
                          </a>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        {hasBody ? (
          <div className={cx(ui.wrap, styles.body)}>
            {toc.length > 0 ? (
              <nav className={styles.index} aria-label="In this gallery">
                <p className={styles.indexTitle}>In this gallery</p>
                <ol>
                  {toc.map((entry) => (
                    <li key={entry.id}>
                      <a href={`#${entry.id}`}>
                        <span aria-hidden="true">{entry.number} </span>
                        {entry.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            <div className={styles.main}>
              {project.body ? (
                <div className={styles.wallText}>
                  <Prose data={project.body} />
                </div>
              ) : null}
              <ExhibitBlocks blocks={blocks} facts={facts} />

              {project.skills.length > 0 ? (
                <section className={styles.band} aria-labelledby="skills-title">
                  <h2 id="skills-title" className={styles.bandTitle}>
                    Skills
                  </h2>
                  <ul className={styles.chips}>
                    {project.skills.map((skill) => (
                      <li key={skill.slug}>
                        <Link href={`/ask?q=${encodeURIComponent(skill.name)}`}>{skill.name}</Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {project.organizations.length > 0 ? (
                <section className={styles.band} aria-labelledby="organizations-title">
                  <h2 id="organizations-title" className={styles.bandTitle}>
                    Organisations
                  </h2>
                  <ul className={styles.chips}>
                    {project.organizations.map((organization) => (
                      <li key={organization.name}>
                        {organization.website ? (
                          <a href={organization.website} rel="noopener noreferrer">
                            {organization.name}
                          </a>
                        ) : (
                          <span>{organization.name}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </div>
        ) : null}
      </article>

      {next ? (
        <Link className={styles.exit} href={`/work/${next.slug}`} data-climate={next.climate}>
          <span className={cx(ui.wrap, styles.exitRow)}>
            <span>
              <span className={styles.exitLabel}>Next vault · {next.catalogue}</span>
              <span className={styles.exitTitle}>
                {next.title} <span aria-hidden="true">→</span>
              </span>
            </span>
            <span className={styles.exitNote} aria-hidden="true">
              The light changes as you enter
            </span>
          </span>
        </Link>
      ) : null}
    </PageFrame>
  )
}
