import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries, type SpecimenFact } from '@/components/blocks/ExhibitBlocks'
import { ExhibitHeader, OrgMonogram, Section, TableOfContents } from '@/components/museum'
import { Trail, trailTo } from '@/components/strata/Frame'
import {
  EDUCATION_LEVELS,
  EDUCATION_STATUSES,
  ENGAGEMENT_TYPES,
  labelFor,
  WORK_MODES,
} from '@/content/options'
import {
  getRecordEntryBySlug,
  listRecordEntrySlugs,
  type PublicEducation,
  type PublicExperience,
} from '@/server/public-data'
import ui from '@/components/strata/ui.module.css'

import { PageFrame } from '../../_components/frame'
import pages from '../../_components/pages.module.css'
import styles from './page.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadEntry = cache(getRecordEntryBySlug)

export async function generateStaticParams() {
  const slugs = await listRecordEntrySlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await loadEntry((await params).slug)
  if (!entry) return {}
  return { title: entry.kind === 'experience' ? entry.role : entry.title }
}

function Facts({ facts }: { facts: SpecimenFact[] }) {
  return (
    <dl className={pages.facts}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Organisation({ name, url, confidential }: { name: string; url: string | null; confidential: boolean }) {
  // An organisation logo (orgLogo) is a Media upload; public pages show the
  // monogram until the public media route exists (P1-05).
  return (
    <p className={styles.organisation}>
      <OrgMonogram name={name} confidential={confidential} />
      {url ? (
        <a href={url} rel="noopener noreferrer">
          {name}
        </a>
      ) : (
        <span>{name}</span>
      )}
    </p>
  )
}

function ExperienceEntry({ entry }: { entry: PublicExperience }) {
  // ADR-0013: no period on the public site.
  const facts: SpecimenFact[] = []
  if (entry.engagementType) facts.push({ label: 'Engagement', value: labelFor(ENGAGEMENT_TYPES, entry.engagementType) })
  if (entry.mode) facts.push({ label: 'Mode', value: labelFor(WORK_MODES, entry.mode) })
  if (entry.location) facts.push({ label: 'Location', value: entry.location })
  if (entry.stack.length > 0) facts.push({ label: 'Stack', value: entry.stack.map((skill) => skill.name).join(', ') })
  const toc = tocEntries(entry.blocks)
  const organisation = entry.confidentialOrganization ? 'Confidential organisation' : entry.organization?.name

  return (
    <>
      <ExhibitHeader label={`Record · ${labelFor(ENGAGEMENT_TYPES, entry.engagementType) || 'Work'}`} title={entry.role} lede={entry.summary}>
        {organisation ? (
          <Organisation
            name={organisation}
            url={entry.orgUrl ?? entry.organization?.website ?? null}
            confidential={entry.confidentialOrganization}
          />
        ) : null}
      </ExhibitHeader>

      <div className={pages.exhibit}>
        <aside className={pages.exhibitAside} aria-label="About this role">
          <Facts facts={facts} />
          <TableOfContents entries={toc} />
        </aside>
        <div className={styles.main}>
          {entry.titles.length > 0 ? (
            <Section id="titles-title" title="Titles held">
              <ul className={pages.list}>
                {entry.titles.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
            </Section>
          ) : null}

          <ExhibitBlocks blocks={entry.blocks} facts={facts} />

          {entry.confidentiality ? <p className={pages.notice}>{entry.confidentiality}</p> : null}

          {entry.methods.length > 0 ? (
            <Section id="methods-title" title="Methods">
              <ul className={pages.list}>
                {entry.methods.map((method) => (
                  <li key={method}>{method}</li>
                ))}
              </ul>
            </Section>
          ) : null}

          {entry.stack.length > 0 ? (
            <Section id="stack-title" title="Stack">
              <ul className={pages.chips}>
                {entry.stack.map((skill) => (
                  <li key={skill.slug}>
                    <Link href={`/ask?q=${encodeURIComponent(skill.name)}`}>{skill.name}</Link>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {entry.referencesOnRequest ? <p className={pages.muted}>References available on request.</p> : null}
        </div>
      </div>
    </>
  )
}

function EducationEntry({ entry }: { entry: PublicEducation }) {
  const facts: SpecimenFact[] = []
  if (entry.level) facts.push({ label: 'Level', value: labelFor(EDUCATION_LEVELS, entry.level) })
  facts.push({ label: 'Status', value: labelFor(EDUCATION_STATUSES, entry.status) })
  if (entry.faculty) facts.push({ label: 'Faculty', value: entry.faculty })

  return (
    <>
      <ExhibitHeader label={`Record · ${labelFor(EDUCATION_LEVELS, entry.level) || 'Education'}`} title={entry.title} lede={entry.programme}>
        {entry.institution ? (
          <Organisation name={entry.institution.name} url={entry.institution.website} confidential={false} />
        ) : null}
      </ExhibitHeader>

      <div className={pages.exhibit}>
        <aside className={pages.exhibitAside} aria-label="About this education">
          <Facts facts={facts} />
        </aside>
        <div className={styles.main}>
          {entry.modules.length > 0 ? (
            <Section id="modules-title" title="Modules">
              <ul className={pages.list}>
                {entry.modules.map((module) => (
                  <li key={module}>{module}</li>
                ))}
              </ul>
            </Section>
          ) : null}
          {entry.roles.length > 0 ? (
            <Section id="roles-title" title="Roles">
              <ul className={pages.list}>
                {entry.roles.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ul>
            </Section>
          ) : null}
        </div>
      </div>
    </>
  )
}

export default async function RecordEntryPage({ params }: Props) {
  const entry = await loadEntry((await params).slug)
  if (!entry) notFound()
  const title = entry.kind === 'experience' ? entry.role : entry.title

  return (
    <PageFrame wing="record" page={title}>
      <div className={`${ui.wrap} ${ui.body}`}>
        <Trail crumbs={trailTo('record', title)} />
        <article className={styles.specimenTag}>
          {entry.kind === 'experience' ? <ExperienceEntry entry={entry} /> : <EducationEntry entry={entry} />}
        </article>
      </div>
    </PageFrame>
  )
}
