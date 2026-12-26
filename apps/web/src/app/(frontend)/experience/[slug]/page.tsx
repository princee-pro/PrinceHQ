import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'
import { cache } from 'react'

import { ExhibitBlocks } from '@/components/blocks/ExhibitBlocks'
import { Band, ConnectionMap, Facts, learningStyles as styles, PageOpening, PreviousNext, Row } from '@/components/learning'
import { experienceOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { formatPeriod } from '@/content/format'
import { neighbourhood } from '@/content/learning-map'
import { ENGAGEMENT_TYPES, labelFor, WORK_MODES } from '@/content/options'
import { standing } from '@/content/projects'
import { getJourney, getLearning, getRecordEntryBySlug, listExperience, listProjects, listRecordEntrySlugs } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadEntry = cache(getRecordEntryBySlug)

export async function generateStaticParams() {
  return (await listRecordEntrySlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await loadEntry((await params).slug)
  if (!entry) return {}
  if (entry.kind === 'education') return { title: entry.title }
  return shared(`/experience/${entry.slug}`, { title: entry.organization ? `${entry.role}, ${entry.organization.name}` : entry.role, description: entry.summary ?? undefined })
}

/** A role (S4-B): what it was, what I did, what ran beside it, and where it leads on this site. */
export default async function RolePage({ params }: Props) {
  const { slug } = await params
  const entry = await loadEntry(slug)
  if (!entry) missing()
  // S3: schools have pages of their own. Old links keep working.
  if (entry.kind === 'education') permanentRedirect(`/education/${entry.slug}`)

  const [journey, roles, allProjects, learning] = await Promise.all([getJourney(), listExperience(), listProjects(), getLearning()])
  const near = neighbourhood(entry.stack, learning.sources, learning.uses, { leave: [`role-${entry.slug}`] })
  const organisation = entry.confidentialOrganization ? 'Confidential organisation' : (entry.organization?.name ?? null)
  const website = entry.orgUrl ?? entry.organization?.website ?? null
  const facts = [
    ...(organisation
      ? [
          {
            label: 'Organisation',
            value: website ? (
              <a href={website} rel="noopener noreferrer">
                {organisation}
              </a>
            ) : (
              organisation
            ),
          },
        ]
      : []),
    ...(entry.period ? [{ label: 'Dates', value: formatPeriod(entry.period) }] : []),
    ...(entry.engagementType ? [{ label: 'Engagement', value: labelFor(ENGAGEMENT_TYPES, entry.engagementType) }] : []),
    ...(entry.mode ? [{ label: 'Arrangement', value: labelFor(WORK_MODES, entry.mode) }] : []),
    ...(entry.location ? [{ label: 'Place', value: entry.location }] : []),
  ]

  const overlaps = new Set(journey.bars.find((bar) => bar.id === `w-${entry.slug}`)?.overlaps)
  const beside = journey.bars.filter((bar) => overlaps.has(bar.id))
  const named = new Set(entry.projects.map((project) => project.slug))
  const projects = allProjects.filter((project) => named.has(project.slug))
  const lessons = [...entry.education, ...entry.credentials]

  const pages = roles.filter((role) => role.slug)
  const position = pages.findIndex((role) => role.slug === entry.slug)
  const neighbour = (at: number) => {
    const role = pages[at]
    return role ? { title: role.organization ? `${role.organization.name}: ${role.role}` : role.role, href: `/experience/${role.slug}` } : null
  }

  return (
    <article>
      <PageOpening
        trail={[
          { label: 'Experience', href: '/experience' },
        ]}
        title={entry.role}
        lede={entry.summary}
        art={journey.bars.some((bar) => bar.id === `w-${entry.slug}`) ? experienceOpening(journey, `w-${entry.slug}`) : null}
      >
        {facts.length > 0 ? <Facts facts={facts} /> : null}
      </PageOpening>

      <SectionTabs
        label="On this page"
        here={{ title: entry.organization?.name ?? entry.role, href: '#main' }}
        tabs={[
          ...(entry.methods.length > 0 ? [{ label: 'What I did', href: '#methods-title' }] : []),
          ...(entry.stack.length > 0 ? [{ label: 'Skills', href: '#stack-title' }] : []),
          ...(projects.length > 0 || lessons.length > 0 ? [{ label: 'Connected to', href: '#connected-title' }] : []),
          ...(beside.length > 0 ? [{ label: 'At the same time', href: '#beside-title' }] : []),
        ]}
      />

      {entry.blocks.length > 0 ? (
        <section className={`${styles.band} ${styles.raised}`} data-surface="dark" aria-label="About the role">
          <div className={styles.wrap}>
            <ExhibitBlocks blocks={entry.blocks} />
          </div>
        </section>
      ) : null}

      {entry.titles.length > 0 ? (
        <Band id="titles-title" title="Titles held" surface="paper" tone="linen">
          <ul className={styles.topics}>
            {entry.titles.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </Band>
      ) : null}

      {entry.methods.length > 0 ? (
        <Band id="methods-title" title="What I did" surface="paper" lede={entry.confidentiality}>
          <ul className={`${styles.topics} ${styles.statements}`}>
            {entry.methods.map((method) => (
              <li key={method}>{method}</li>
            ))}
          </ul>
        </Band>
      ) : null}

      {entry.stack.length > 0 ? (
        <Band id="stack-title" title="Skills it used" surface="paper" tone="linen" lede="With what taught them, and where else I use them.">
          <ConnectionMap map={near} titles={{ left: 'Where I learned them', middle: 'Skills it used', right: 'Also used in' }} />
        </Band>
      ) : null}

      {projects.length > 0 || lessons.length > 0 ? (
        <Band id="connected-title" title="Connected to" surface="paper">
          <ul className={styles.rows}>
            {projects.map((project) => (
              <Row key={project.slug} title={project.title} href={`/projects/${project.slug}`} meta={standing(project)}>
                {project.question ?? project.summary ? <p>{project.question ?? project.summary}</p> : null}
              </Row>
            ))}
            {lessons.map((lesson) => (
              <Row key={lesson.href} title={lesson.title} href={lesson.href} meta={lesson.href.startsWith('/education') ? 'Education' : 'Training'} />
            ))}
          </ul>
        </Band>
      ) : null}

      {beside.length > 0 ? (
        <Band id="beside-title" title="At the same time" lede="What else I was doing in those months.">
          <ul className={styles.rows}>
            {beside.map((bar) => (
              <Row key={bar.id} title={bar.title} href={bar.href} meta={bar.detail}>
                <p>{formatPeriod(bar.period)}</p>
              </Row>
            ))}
          </ul>
          {entry.referencesOnRequest ? <p className={styles.after}>References available on request.</p> : null}
        </Band>
      ) : null}

      <PreviousNext label="Other roles" previous={neighbour(position - 1)} next={neighbour(position + 1)} />
    </article>
  )
}
