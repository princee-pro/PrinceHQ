import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState, Section } from '@/components/museum'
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
} from '@/server/public-data'

import pages from '../_components/pages.module.css'
import type { SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'

export const metadata: Metadata = { title: 'Record' }

// A record of background, not a timeline (P2-03 section 2, ADR-0013): four
// sections, each in the owner's order. No date or period of education, work
// or projects is shown; credentials keep their completion date. The lane
// keys stay as they were, so existing ?lane= links keep working.
type SectionKey = 'education' | 'work' | 'credentials' | 'projects'

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: 'education', label: 'Education' },
  { key: 'work', label: 'Experience' },
  { key: 'credentials', label: 'Credentials' },
  { key: 'projects', label: 'Projects' },
]

function selectedSections(params: Record<string, string | string[] | undefined>): SectionKey[] {
  const raw = params.lane
  const values = Array.isArray(raw) ? raw : raw ? [raw] : []
  const keys = SECTIONS.map((section) => section.key).filter((key) => values.includes(key))
  return keys.length > 0 ? keys : SECTIONS.map((section) => section.key)
}

/** The /record URL with one section switched on or off. */
function toggleHref(selected: SectionKey[], toggle: SectionKey): string {
  const next = selected.includes(toggle) ? selected.filter((key) => key !== toggle) : [...selected, toggle]
  const query = new URLSearchParams()
  if (next.length > 0 && next.length < SECTIONS.length) for (const key of next) query.append('lane', key)
  const text = query.toString()
  return text ? `/record?${text}` : '/record'
}

const present = (values: (string | null | undefined)[]): string[] => values.filter((value): value is string => Boolean(value))

function Row({ title, href, meta, summary }: { title: string; href: string | null; meta: string[]; summary: string | null }) {
  return (
    <div className={pages.row}>
      <h3 className={pages.rowTitle}>{href ? <Link href={href}>{title}</Link> : title}</h3>
      {meta.length > 0 ? <p className={pages.meta}>{meta.join(' · ')}</p> : null}
      {summary ? <p className={pages.muted}>{summary}</p> : null}
    </div>
  )
}

function CredentialRow({ credential, level }: { credential: PublicCredential; level: 3 | 4 }) {
  const Heading = level === 3 ? 'h3' : 'h4'
  const meta = present([
    credential.issuer?.name,
    credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null,
  ])
  return (
    <div className={pages.row}>
      <Heading className={pages.rowTitle}>
        {credential.exhibit && credential.slug ? <Link href={`/archive/${credential.slug}`}>{credential.title}</Link> : credential.title}
      </Heading>
      <p className={pages.meta}>
        {meta.join(' · ')}
        {credential.completedOn ? (
          <>
            {meta.length > 0 ? ' · ' : null}
            Completed <time dateTime={machineDate(credential.completedOn)}>{formatDate(credential.completedOn)}</time>
          </>
        ) : null}
      </p>
    </div>
  )
}

// The section filter is a query string (?lane=): everything works without JavaScript.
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
  const shown = SECTIONS.filter((section) => selected.includes(section.key) && counts[section.key] > 0)

  return (
    <>
      <WingHeader wingKey="record" wings={wings}>
        <p>
          <Link className={pages.quietLink} href="/cv">
            The record as a printable CV
          </Link>
        </p>
      </WingHeader>

      <nav aria-label="Sections">
        <p className={pages.fieldLabel}>Sections</p>
        <ul className={pages.chips}>
          {SECTIONS.map((section) => (
            <li key={section.key}>
              <Link href={toggleHref(selected, section.key)} aria-current={selected.includes(section.key) ? 'true' : undefined}>
                <span aria-hidden="true">{selected.includes(section.key) ? '■ ' : '□ '}</span>
                {section.label} · {counts[section.key]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {shown.length === 0 ? <EmptyState>Nothing on the record for this selection.</EmptyState> : null}

      {shown.map((section) => (
        <Section key={section.key} id={`record-${section.key}`} title={section.label}>
          <p className={pages.meta}>{plural(counts[section.key], 'entry', 'entries')}</p>
          <div className={pages.catalogue}>
            {section.key === 'education'
              ? education.map((entry) => (
                  <Row
                    key={entry.slug ?? entry.title}
                    title={entry.title}
                    href={entry.slug ? `/education/${entry.slug}` : null}
                    meta={present([
                      entry.institution?.name,
                      labelFor(EDUCATION_LEVELS, entry.level),
                      labelFor(EDUCATION_STATUSES, entry.status),
                    ])}
                    summary={entry.programme}
                  />
                ))
              : null}
            {section.key === 'work'
              ? experience.map((entry) => (
                  <Row
                    key={entry.slug ?? entry.role}
                    title={entry.role}
                    href={entry.slug ? `/record/${entry.slug}` : null}
                    meta={present([
                      entry.confidentialOrganization ? 'Confidential organisation' : entry.organization?.name,
                      labelFor(ENGAGEMENT_TYPES, entry.engagementType),
                    ])}
                    summary={entry.summary}
                  />
                ))
              : null}
            {section.key === 'credentials' ? (
              <>
                {programmes.map((programme) => (
                  <div key={programme.id}>
                    <CredentialRow credential={programme} level={3} />
                    {programme.courses.length > 0 ? (
                      <div className={pages.nested} aria-label={`Courses in ${programme.title}`}>
                        {programme.courses.map((course) => (
                          <CredentialRow key={course.id} credential={course} level={4} />
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
                {standalone.map((credential) => (
                  <CredentialRow key={credential.id} credential={credential} level={3} />
                ))}
              </>
            ) : null}
            {section.key === 'projects'
              ? projects.map((project) => (
                  <Row
                    key={project.slug}
                    title={project.title}
                    href={`/work/${project.slug}`}
                    meta={present([labelFor(GALLERIES, project.gallery), labelFor(PROJECT_STATUSES, project.status)])}
                    summary={project.summary}
                  />
                ))
              : null}
          </div>
        </Section>
      ))}
    </>
  )
}
