import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { DepthRuler, ExhibitHeader, Section, VerifyLink } from '@/components/museum'
import { formatDay } from '@/content/format'
import { CREDENTIAL_KINDS, CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { wing } from '@/content/wings'
import { getCredentialBySlug, listCredentialExhibitSlugs } from '@/server/public-data'

import pages from '../../_components/pages.module.css'
import { Certificate, CertificateThumbnail } from './Certificate'
import styles from './certificate.module.css'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadCredential = cache(getCredentialBySlug)

export async function generateStaticParams() {
  const slugs = await listCredentialExhibitSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const credential = await loadCredential((await params).slug)
  return credential ? { title: credential.title } : {}
}

export default async function CredentialExhibitPage({ params }: Props) {
  const credential = await loadCredential((await params).slug)
  if (!credential) notFound()

  const archive = wing('archive')
  const trail = [
    { label: archive.name, href: archive.path },
    ...(credential.program
      ? [{ label: credential.program.title, href: credential.program.slug ? `/archive/${credential.program.slug}` : undefined }]
      : []),
    { label: credential.title },
  ]

  return (
    <article>
      <DepthRuler trail={trail} />
      <ExhibitHeader
        label={`${labelFor(CREDENTIAL_KINDS, credential.kind)} · ${labelFor(CREDENTIAL_STATUSES, credential.status)}`}
        title={credential.title}
      >
        {credential.verificationUrl ? <VerifyLink href={credential.verificationUrl} subject={credential.title} /> : null}
      </ExhibitHeader>

      <div className={pages.columns}>
        <div className={pages.stack}>
          {credential.certificate ? (
            <Certificate image={credential.certificate} title={credential.title} />
          ) : null}

          {credential.syllabus.length > 0 ? (
            <Section id="syllabus-title" title="Syllabus">
              <ol className={pages.list}>
                {credential.syllabus.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ol>
            </Section>
          ) : null}

          {credential.courses.length > 0 ? (
            <Section id="courses-title" title="Courses">
              <ul className={`${styles.courses} ${credential.courses.some((course) => course.certificate) ? styles.withThumbnails : ''}`}>
                {credential.courses.map((course) => (
                  <li key={course.id} className={styles.course}>
                    {course.certificate ? <CertificateThumbnail image={course.certificate} /> : null}
                    <p>
                      {course.exhibit && course.slug ? <Link href={`/archive/${course.slug}`}>{course.title}</Link> : course.title}
                      {course.completedOn ? <span className={pages.muted}>, completed {formatDay(course.completedOn)}</span> : null}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {credential.skills.length > 0 ? (
            <Section id="skills-title" title="Skills">
              <ul className={pages.chips}>
                {credential.skills.map((skill) => (
                  <li key={skill.slug}>
                    <Link href={`/ask?q=${encodeURIComponent(skill.name)}`}>{skill.name}</Link>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {credential.relatedProjects.length > 0 ? (
            <Section id="related-title" title="Related projects">
              <ul className={pages.list}>
                {credential.relatedProjects.map((project) => (
                  <li key={project.slug}>
                    <Link href={`/work/${project.slug}`}>{project.title}</Link>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </div>

        <dl className={pages.facts} aria-label="Credential details">
          {credential.issuer ? (
            <div>
              <dt>Issuer</dt>
              <dd>
                {credential.issuer.website ? (
                  <a href={credential.issuer.website} rel="noopener noreferrer">
                    {credential.issuer.name}
                  </a>
                ) : (
                  credential.issuer.name
                )}
              </dd>
            </div>
          ) : null}
          {credential.completedOn ? (
            <div>
              <dt>Completed</dt>
              <dd>{formatDay(credential.completedOn)}</dd>
            </div>
          ) : null}
          {credential.credentialId ? (
            <div>
              <dt>Credential ID</dt>
              <dd>{credential.credentialId}</dd>
            </div>
          ) : null}
          {credential.program ? (
            <div>
              <dt>Part of</dt>
              <dd>
                {credential.program.slug ? (
                  <Link href={`/archive/${credential.program.slug}`}>{credential.program.title}</Link>
                ) : (
                  credential.program.title
                )}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    </article>
  )
}
