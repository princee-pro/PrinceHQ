import type { Metadata } from 'next'
import Link from 'next/link'
import { cache, Fragment } from 'react'

import { Band, Facts, PageOpening, Paragraphs, PreviousNext, Row, SkillLinks, learningStyles as styles } from '@/components/learning'
import { experienceOpening } from '@/components/openings'
import { formatPeriod } from '@/content/format'
import { EDUCATION_LEVELS, EDUCATION_STATUSES, labelFor } from '@/content/options'
import { getJourney, listEducation, type PublicModule } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const load = cache(listEducation)

export async function generateStaticParams() {
  return (await load()).flatMap((entry) => (entry.slug ? [{ slug: entry.slug }] : []))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const entry = (await load()).find((item) => item.slug === slug)
  return entry ? shared(`/education/${slug}`, { title: entry.title, description: entry.institution ? `${entry.title}, ${entry.institution.name}.` : undefined }) : {}
}

/** The owner's own projects near a subject. Said plainly: they are independent, not coursework. */
function RelatedWork({ module }: { module: PublicModule }) {
  if (module.projects.length === 0) return null
  return (
    <p>
      Related independent work:{' '}
      {module.projects.map((project, index) => (
        <Fragment key={project.slug}>
          {index > 0 ? ', ' : null}
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </Fragment>
      ))}
    </p>
  )
}

export default async function SchoolPage({ params }: Props) {
  const { slug } = await params
  const [all, journey] = await Promise.all([load(), getJourney()])
  const entries = all.filter((item) => item.slug)
  const index = entries.findIndex((item) => item.slug === slug)
  const entry = entries[index]
  if (!entry) missing()

  const facts = [
    ...(entry.institution
      ? [
          {
            label: 'School',
            value: entry.institution.website ? (
              <a href={entry.institution.website} rel="noopener noreferrer">
                {entry.institution.name}
              </a>
            ) : (
              entry.institution.name
            ),
          },
        ]
      : []),
    ...(entry.level ? [{ label: 'Level', value: labelFor(EDUCATION_LEVELS, entry.level) }] : []),
    ...(entry.period ? [{ label: 'Dates', value: formatPeriod(entry.period) }] : []),
    { label: 'Status', value: labelFor(EDUCATION_STATUSES, entry.status) },
    ...(entry.faculty ? [{ label: 'Faculty', value: entry.faculty }] : []),
    ...(entry.roles.length > 0 ? [{ label: 'Role', value: entry.roles.join(', ') }] : []),
  ]
  const open = entry.modules.filter((module) => module.slug)
  const rest = entry.modules.filter((module) => !module.slug)
  const neighbour = (at: number) => (entries[at] ? { title: entries[at].title, href: `/education/${entries[at].slug}` } : null)

  return (
    <article>
      <PageOpening
        trail={[{ label: 'Education', href: '/education' }]}
        title={entry.title}
        lede={entry.programme && !entry.title.includes(entry.programme) ? entry.programme : null}
        art={journey.bars.some((bar) => bar.id === `s-${entry.slug}`) ? experienceOpening(journey, `s-${entry.slug}`) : null}
      >
        <Facts facts={facts} />
      </PageOpening>

      {entry.overview ? (
        <Band id="overview-title" title="What it is about" tone="raised">
          <Paragraphs text={entry.overview} />
        </Band>
      ) : null}

      {open.length > 0 ? (
        <Band id="subjects-title" title="Subjects in detail" surface="paper">
          <ul className={styles.rows}>
            {open.map((module) => (
              <Row key={module.slug} title={module.name} href={`/education/${entry.slug}/${module.slug}`}>
                {module.summary ? <p>{module.summary}</p> : null}
                <SkillLinks skills={module.skills} label={`Skills from ${module.name}`} />
                <RelatedWork module={module} />
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      {rest.length > 0 ? (
        <Band id="all-subjects-title" title={open.length > 0 ? 'Also studied' : 'Subjects'} surface="paper" tone="linen">
          <ul className={styles.topics}>
            {rest.map((module) => (
              <li key={module.name}>{module.name}</li>
            ))}
          </ul>
        </Band>
      ) : null}

      {entry.modules.length === 0 && !entry.overview ? (
        <Band id="more-title" title="Where it led" surface="paper">
          <p className={styles.lede}>
            See <Link href="/education">how the courses connect to the projects</Link>, or <Link href="/skills">every skill with its evidence</Link>.
          </p>
        </Band>
      ) : null}

      <PreviousNext label="Other schools" previous={neighbour(index - 1)} next={neighbour(index + 1)} />
    </article>
  )
}
