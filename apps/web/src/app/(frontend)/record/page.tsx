import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import ui from '@/components/strata/ui.module.css'
import { roman } from '@/content/climate'
import { formatDate, machineDate, plural } from '@/content/format'
import {
  CREDENTIAL_STATUSES,
  EDUCATION_LEVELS,
  EDUCATION_STATUSES,
  ENGAGEMENT_TYPES,
  GALLERIES,
  labelFor,
  PROJECT_STATUSES,
} from '@/content/options'
import { byCompletion, programmesByCompletion } from '@/content/record'
import {
  getWings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listProjects,
  type PublicCredential,
  type PublicProgram,
} from '@/server/public-data'

import { PageFrame } from '../_components/frame'
import type { SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const metadata: Metadata = { title: 'The Record' }

// A record of background, not a timeline (P2-03 section 2, ADR-0013), drawn
// as a core sample (P2-04): Works on top, Formation at the bedrock. Only
// strata that hold entries are drawn. No date or period of education, work
// or projects is shown; credentials keep their completion date. The lane
// keys stay as they were, so existing ?lane= links keep working.
type SectionKey = 'education' | 'work' | 'credentials' | 'projects'

/** Top to bottom, as the core is drawn. */
const STRATA: { key: SectionKey; label: string }[] = [
  { key: 'projects', label: 'Works' },
  { key: 'credentials', label: 'Credentials' },
  { key: 'work', label: 'Practice' },
  { key: 'education', label: 'Formation' },
]

function selectedSections(params: Record<string, string | string[] | undefined>): SectionKey[] {
  const raw = params.lane
  const values = Array.isArray(raw) ? raw : raw ? [raw] : []
  const keys = STRATA.map((stratum) => stratum.key).filter((key) => values.includes(key))
  return keys.length > 0 ? keys : STRATA.map((stratum) => stratum.key)
}

/** The /record URL with one stratum switched on or off. */
function toggleHref(selected: SectionKey[], toggle: SectionKey): string {
  const next = selected.includes(toggle) ? selected.filter((key) => key !== toggle) : [...selected, toggle]
  const query = new URLSearchParams()
  if (next.length > 0 && next.length < STRATA.length) for (const key of next) query.append('lane', key)
  const text = query.toString()
  return text ? `/record?${text}` : '/record'
}

const present = (values: (string | null | undefined)[]): string[] => values.filter((value): value is string => Boolean(value))

/** A specimen tag beside the core: the title is the link; a second link (verify) sits above the card's own. */
function Tag({
  title,
  href,
  subtitle,
  labels,
  light,
  extra,
}: {
  title: string
  href: string | null
  subtitle?: string | null
  labels: string[]
  light?: string
  extra?: ReactNode
}) {
  return (
    <li className={styles.tag} data-light={light}>
      <h3 className={styles.tagTitle}>
        {href ? (
          <Link className={ui.stretched} href={href}>
            {title}
          </Link>
        ) : (
          title
        )}
      </h3>
      {subtitle ? <p className={styles.tagSubtitle}>{subtitle}</p> : null}
      {labels.length > 0 || extra ? (
        <p className={styles.tagLabels}>
          {labels.map((label, index) => (
            <span key={label} className={index === 0 ? styles.tagLead : undefined}>
              {label}
            </span>
          ))}
          {extra}
        </p>
      ) : null}
    </li>
  )
}

function CredentialTag({ credential }: { credential: PublicCredential | PublicProgram }) {
  const courses = 'courses' in credential ? credential.courses.length : 0
  return (
    <Tag
      title={credential.title}
      href={credential.exhibit && credential.slug ? `/archive/${credential.slug}` : null}
      subtitle={courses > 0 ? plural(courses, 'course') : null}
      labels={present([
        credential.issuer?.name,
        credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null,
      ])}
      extra={
        <>
          {credential.completedOn ? (
            <span>
              Completed <time dateTime={machineDate(credential.completedOn)}>{formatDate(credential.completedOn)}</time>
            </span>
          ) : null}
          {credential.verificationUrl ? (
            <a className={styles.verify} href={credential.verificationUrl} rel="noopener noreferrer">
              Verify at source <span aria-hidden="true">↗</span>
              <span className={ui.srOnly}>: {credential.title}</span>
            </a>
          ) : null}
        </>
      }
    />
  )
}

// The strata filter is a query string (?lane=): everything works without JavaScript.
export default async function RecordPage({ searchParams }: { searchParams: SearchParams }) {
  const selected = selectedSections(await searchParams)
  const [wings, education, experience, credentials, projects] = await Promise.all([
    getWings(),
    listEducation(),
    listExperience(),
    listCredentialsGrouped(),
    listProjects(),
  ])
  const programmes = programmesByCompletion(credentials.programs)
  const standalone = [...credentials.standalone].sort(byCompletion)
  const counts: Record<SectionKey, number> = {
    education: education.length,
    work: experience.length,
    credentials: programmes.length + standalone.length,
    projects: projects.length,
  }
  const held = STRATA.filter((stratum) => counts[stratum.key] > 0)
  const shown = held.filter((stratum) => selected.includes(stratum.key))
  const all = selected.length === STRATA.length

  return (
    <PageFrame wing="record">
      <WingHeader wingKey="record" wings={wings}>
        <nav className={styles.lanes} aria-label="Strata">
          <ul>
            <li>
              <Link href="/record" aria-current={all ? 'true' : undefined}>
                All strata
              </Link>
            </li>
            {held.map((stratum) => (
              <li key={stratum.key}>
                <Link
                  href={toggleHref(selected, stratum.key)}
                  aria-current={!all && selected.includes(stratum.key) ? 'true' : undefined}
                >
                  <span aria-hidden="true">{!all && selected.includes(stratum.key) ? '■ ' : ''}</span>
                  {stratum.label} · {counts[stratum.key]}
                </Link>
              </li>
            ))}
          </ul>
          <Link className={styles.cv} href="/cv">
            The Record as a printable CV <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </WingHeader>

      <div className={`${ui.wrap} ${ui.body}`}>
        {shown.length === 0 ? <p className={ui.empty}>Nothing on the record for this selection.</p> : null}

        <div className={styles.core}>
          {shown.map((stratum) => (
            <section
              key={stratum.key}
              id={`record-${stratum.key}`}
              className={styles.stratum}
              data-stratum={stratum.key}
              aria-labelledby={`record-${stratum.key}-title`}
            >
              <span className={styles.sample} aria-hidden="true" />
              <div className={styles.legend}>
                <p className={styles.depth}>
                  Stratum {roman(held.length - held.indexOf(stratum))}
                  {stratum.key === held[held.length - 1]?.key ? ' · Bedrock' : null}
                </p>
                <h2 id={`record-${stratum.key}-title`} className={styles.stratumTitle}>
                  {stratum.label}
                </h2>
                <p className={styles.count}>{plural(counts[stratum.key], 'entry', 'entries')}</p>
              </div>
              <ul className={styles.tags}>
                {stratum.key === 'projects'
                  ? projects.map((project) => (
                      <Tag
                        key={project.slug}
                        title={project.title}
                        href={`/work/${project.slug}`}
                        subtitle={project.summary}
                        labels={present([labelFor(GALLERIES, project.gallery), labelFor(PROJECT_STATUSES, project.status)])}
                        light={project.gallery === 'flagship' ? project.climate : undefined}
                      />
                    ))
                  : null}
                {stratum.key === 'credentials'
                  ? [...programmes, ...standalone].map((credential) => (
                      <CredentialTag key={credential.id} credential={credential} />
                    ))
                  : null}
                {stratum.key === 'work'
                  ? experience.map((entry) => (
                      <Tag
                        key={entry.slug ?? entry.role}
                        title={entry.role}
                        href={entry.slug ? `/record/${entry.slug}` : null}
                        subtitle={entry.confidentialOrganization ? 'Confidential organisation' : entry.organization?.name}
                        labels={present([labelFor(ENGAGEMENT_TYPES, entry.engagementType)])}
                      />
                    ))
                  : null}
                {stratum.key === 'education'
                  ? education.map((entry) => (
                      <Tag
                        key={entry.slug ?? entry.title}
                        title={entry.title}
                        href={entry.slug ? `/record/${entry.slug}` : null}
                        subtitle={entry.institution?.name}
                        labels={present([labelFor(EDUCATION_STATUSES, entry.status), labelFor(EDUCATION_LEVELS, entry.level)])}
                      />
                    ))
                  : null}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </PageFrame>
  )
}
