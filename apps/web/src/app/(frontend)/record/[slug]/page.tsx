import type { Metadata } from 'next'
import Link from 'next/link'
import { permanentRedirect } from 'next/navigation'
import { cache } from 'react'

import { ExhibitBlocks, tocEntries, type SpecimenFact } from '@/components/blocks/ExhibitBlocks'
import { DepthRuler, ExhibitHeader, OrgMonogram, Section, TableOfContents } from '@/components/museum'
import { formatPeriod } from '@/content/format'
import {
  ENGAGEMENT_TYPES,
  labelFor,
  WORK_MODES,
} from '@/content/options'
import { wing } from '@/content/wings'
import {
  getRecordEntryBySlug,
  listRecordEntrySlugs,
  type PublicExperience,
} from '@/server/public-data'

import { missing } from '../../_components/missing'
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
  const facts: SpecimenFact[] = []
  if (entry.period) facts.push({ label: 'Dates', value: formatPeriod(entry.period) })
  if (entry.engagementType) facts.push({ label: 'Engagement', value: labelFor(ENGAGEMENT_TYPES, entry.engagementType) })
  if (entry.mode) facts.push({ label: 'Arrangement', value: labelFor(WORK_MODES, entry.mode) })
  if (entry.location) facts.push({ label: 'Place', value: entry.location })
  if (entry.stack.length > 0) facts.push({ label: 'Stack', value: entry.stack.map((skill) => skill.name).join(', ') })
  const toc = tocEntries(entry.blocks)
  const connected = [...entry.projects.map(({ slug, title }) => ({ title, href: `/projects/${slug}` })), ...entry.education, ...entry.credentials]
  const organisation = entry.confidentialOrganization ? 'Confidential organisation' : entry.organization?.name

  return (
    <>
      <ExhibitHeader label={labelFor(ENGAGEMENT_TYPES, entry.engagementType) || 'Role'} title={entry.role} lede={entry.summary}>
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
            <Section id="methods-title" title="What I did">
              <ul className={pages.list}>
                {entry.methods.map((method) => (
                  <li key={method}>{method}</li>
                ))}
              </ul>
            </Section>
          ) : null}

          {entry.stack.length > 0 ? (
            <Section id="stack-title" title="Skills it used">
              <ul className={pages.chips}>
                {entry.stack.map((skill) => (
                  <li key={skill.slug}>
                    <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {connected.length > 0 ? (
            <Section id="connected-title" title="Connected to">
              <ul className={pages.list}>
                {connected.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.title}</Link>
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

export default async function RecordEntryPage({ params }: Props) {
  const entry = await loadEntry((await params).slug)
  if (!entry) missing()
  // S3: schools have pages of their own. Old links keep working.
  if (entry.kind === 'education') permanentRedirect(`/education/${entry.slug}`)
  const record = wing('record')

  return (
    <article>
      <DepthRuler trail={[{ label: record.name, href: record.path }, { label: entry.role }]} />
      <ExperienceEntry entry={entry} />
    </article>
  )
}
