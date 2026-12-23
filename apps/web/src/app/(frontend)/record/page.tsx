import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState, Section } from '@/components/museum'
import { formatDate, formatPeriod, plural } from '@/content/format'
import {
  CREDENTIAL_STATUSES,
  ENGAGEMENT_TYPES,
  labelFor,
  WORK_MODES,
} from '@/content/options'
import { standing } from '@/content/projects'
import { byCompletion, programmesByCompletion } from '@/content/record'
import {
  getWings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listProjects,
  type PublicCredential,
  studiesOf,
} from '@/server/public-data'

import pages from '../_components/pages.module.css'
import type { SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'

export const metadata: Metadata = { title: 'Record' }

// The whole background on one page: four sections, each entry with its dates
// (ADR-0018). Projects show no dates: a role's dates say nothing about a
// project's. The lane keys stay as they were, so existing ?lane= links work.
type SectionKey = 'education' | 'work' | 'credentials' | 'projects'

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: 'work', label: 'Experience' },
  { key: 'education', label: 'Education' },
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
      {meta.length > 0 ? <p className={pages.meta}>{meta.join('. ')}</p> : null}
      {summary ? <p className={pages.muted}>{summary}</p> : null}
    </div>
  )
}

function CredentialRow({ credential, courses = 0 }: { credential: PublicCredential; courses?: number }) {
  const meta = present([
    credential.issuer?.name,
    credential.period ? formatPeriod(credential.period) : credential.completedOn ? formatDate(credential.completedOn) : null,
    courses > 0 ? plural(courses, 'course') : null,
    credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null,
  ])
  return <Row title={credential.title} href={credential.exhibit && credential.slug ? `/archive/${credential.slug}` : null} meta={meta} summary={null} />
}

// The section filter is a query string (?lane=): everything works without JavaScript.
export default async function RecordPage({ searchParams }: { searchParams: SearchParams }) {
  const selected = selectedSections(await searchParams)
  const [wings, education, experience, credentials, allProjects] = await Promise.all([
    getWings(),
    listEducation(),
    listExperience(),
    listCredentialsGrouped(),
    listProjects(),
  ])
  // The designs that are not built yet stay in the library.
  const projects = allProjects.filter((project) => project.tier !== 'lab')
  const programmes = programmesByCompletion(credentials.programs)
  const standalone = [...credentials.standalone].sort(byCompletion)
  const studies = studiesOf(education, credentials.programs)
  const counts: Record<SectionKey, number> = {
    education: studies.length,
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
                {section.label} ({counts[section.key]})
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
              ? studies.map((study) => (
                  <Row
                    key={study.key}
                    title={study.title}
                    href={study.href}
                    meta={present([study.institution, study.period ? formatPeriod(study.period) : null, study.status])}
                    summary={study.programme && !study.title.includes(study.programme) ? study.programme : null}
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
                      entry.period ? formatPeriod(entry.period) : null,
                      [labelFor(ENGAGEMENT_TYPES, entry.engagementType), labelFor(WORK_MODES, entry.mode).toLowerCase()].filter(Boolean).join(', '),
                    ])}
                    summary={entry.summary}
                  />
                ))
              : null}
            {section.key === 'credentials' ? (
              <>
                {programmes.map((programme) => (
                  <CredentialRow key={programme.id} credential={programme} courses={programme.courses.length} />
                ))}
                {standalone.map((credential) => (
                  <CredentialRow key={credential.id} credential={credential} />
                ))}
              </>
            ) : null}
            {section.key === 'projects'
              ? projects.map((project) => (
                  <Row
                    key={project.slug}
                    title={project.title}
                    href={`/projects/${project.slug}`}
                    meta={present([standing(project)])}
                    summary={project.summary}
                  />
                ))
              : null}
            {section.key === 'projects' && allProjects.length > projects.length ? (
              <p>
                <Link className={pages.quietLink} href="/projects">
                  All {allProjects.length} projects, with the designs not built yet
                </Link>
              </p>
            ) : null}
          </div>
        </Section>
      ))}
    </>
  )
}
