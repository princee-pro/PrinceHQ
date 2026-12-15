import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { type Crumb, Trail, trailTo } from '@/components/strata/Frame'
import ui from '@/components/strata/ui.module.css'
import { VerifyStamp } from '@/components/strata/VerifyStamp'
import { formatDay, machineDate } from '@/content/format'
import { CREDENTIAL_KINDS, CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { getCredentialBySlug, listCredentialExhibitSlugs } from '@/server/public-data'

import { PageFrame } from '../../_components/frame'
import styles from './page.module.css'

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

// A credential's own exhibit (P2-04): its index card at large scale.
export default async function CredentialExhibitPage({ params }: Props) {
  const credential = await loadCredential((await params).slug)
  if (!credential) notFound()

  const [atrium, archive] = trailTo('archive', credential.title)
  const crumbs: Crumb[] = [
    atrium,
    archive,
    ...(credential.program
      ? [{ label: credential.program.title, href: credential.program.slug ? `/archive/${credential.program.slug}` : undefined }]
      : []),
    { label: credential.title },
  ]

  return (
    <PageFrame wing="archive" page={credential.title} tone="paper">
      <div className={`${ui.wrap} ${styles.page}`}>
        <Trail crumbs={crumbs} />
        <div className={styles.layout}>
          <article className={styles.card}>
            <p className={styles.tab}>
              {labelFor(CREDENTIAL_KINDS, credential.kind)} · {labelFor(CREDENTIAL_STATUSES, credential.status)}
            </p>
            <h1 className={styles.title}>{credential.title}</h1>
            <dl className={styles.meta}>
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
                  <dd>
                    <time dateTime={machineDate(credential.completedOn)}>{formatDay(credential.completedOn)}</time>
                  </dd>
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

            {credential.syllabus.length > 0 ? (
              <section aria-labelledby="syllabus-title">
                <h2 id="syllabus-title" className={styles.heading}>
                  Syllabus
                </h2>
                <ol className={styles.ruled}>
                  {credential.syllabus.map((topic) => (
                    <li key={topic}>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {credential.courses.length > 0 ? (
              <section aria-labelledby="courses-title">
                <h2 id="courses-title" className={styles.heading}>
                  Courses
                </h2>
                <ol className={styles.ruled}>
                  {credential.courses.map((course) => (
                    <li key={course.id}>
                      <span>
                        {course.exhibit && course.slug ? <Link href={`/archive/${course.slug}`}>{course.title}</Link> : course.title}
                      </span>
                      {course.completedOn ? (
                        <span className={styles.date}>
                          <time dateTime={machineDate(course.completedOn)}>{formatDay(course.completedOn)}</time>
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {credential.skills.length > 0 ? (
              <section aria-labelledby="skills-title">
                <h2 id="skills-title" className={styles.heading}>
                  Skills
                </h2>
                <ul className={styles.skills}>
                  {credential.skills.map((skill) => (
                    <li key={skill.slug}>
                      <Link href={`/ask?q=${encodeURIComponent(skill.name)}`}>{skill.name}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {credential.relatedProjects.length > 0 ? (
              <section aria-labelledby="related-title">
                <h2 id="related-title" className={styles.heading}>
                  Related works
                </h2>
                <ul className={styles.ruled}>
                  {credential.relatedProjects.map((project) => (
                    <li key={project.slug}>
                      <Link href={`/work/${project.slug}`}>{project.title}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>

          {credential.verificationUrl ? (
            <a className={styles.stamp} href={credential.verificationUrl} rel="noopener noreferrer">
              <VerifyStamp tone="stamp" />
              <span className={styles.stampText}>
                Verify at source <span aria-hidden="true">↗</span>
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </PageFrame>
  )
}
