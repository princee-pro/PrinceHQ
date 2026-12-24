import type { Metadata } from 'next'
import { cache } from 'react'

import { Band, ConnectionMap, Facts, learningStyles as styles, PageOpening, Paragraphs, PreviousNext, Row } from '@/components/learning'
import { SectionTabs } from '@/components/studio'
import { formatDay, formatPeriod } from '@/content/format'
import { neighbourhood } from '@/content/learning-map'
import { CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { ordered } from '@/content/record'
import { credentialHref, getCredentialBySlug, getLearning, listCredentialExhibitSlugs } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { Certificate, CertificateThumbnail } from './Certificate'
import certificate from './certificate.module.css'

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

/**
 * A course or programme (S3): the certificate beside what it covered, the
 * skills it taught, the projects that use them, and the next course.
 */
export default async function CredentialPage({ params }: Props) {
  const credential = await loadCredential((await params).slug)
  if (!credential) missing()
  const learning = await getLearning()

  const programme = learning.programmes.find((item) => item.courses.some((course) => course.id === credential.id))
  const siblings = (programme?.courses ?? []).filter((course) => credentialHref(course))
  const position = siblings.findIndex((course) => course.id === credential.id)
  const neighbour = (at: number) => {
    const course = siblings[at]
    const href = course ? credentialHref(course) : null
    return course && href ? { title: course.title, href } : null
  }
  const courses = learning.programmes.find((item) => item.id === credential.id)?.courses ?? credential.courses

  const near = neighbourhood(credential.skills, learning.sources, learning.uses, { leave: [`c${credential.id}`], limit: 8 })

  // The owner's own links first, then projects that use a skill taught here.
  const taught = new Set(credential.skills.map((skill) => skill.slug))
  const named = new Set(credential.relatedProjects.map((project) => project.slug))
  const projects = learning.projects
    .filter((project) => named.has(project.slug) || project.skills.some((slug) => taught.has(slug)))
    .sort((a, b) => Number(named.has(b.slug)) - Number(named.has(a.slug)))

  const facts = [
    ...(credential.issuer
      ? [
          {
            label: 'Issuer',
            value: credential.issuer.website ? (
              <a href={credential.issuer.website} rel="noopener noreferrer">
                {credential.issuer.name}
              </a>
            ) : (
              credential.issuer.name
            ),
          },
        ]
      : []),
    ...(credential.period ? [{ label: 'Dates', value: formatPeriod(credential.period) }] : []),
    credential.completedOn && !credential.period
      ? { label: 'Completed', value: formatDay(credential.completedOn) }
      : { label: 'Status', value: labelFor(CREDENTIAL_STATUSES, credential.status) },
    ...(credential.credentialId ? [{ label: 'Credential ID', value: credential.credentialId }] : []),
    ...(credential.verificationUrl
      ? [
          {
            label: 'Proof',
            value: (
              <a href={credential.verificationUrl} rel="noopener noreferrer">
                Verify at the source
              </a>
            ),
          }]
      : []),
  ]

  return (
    <article>
      <PageOpening
        trail={[
          { label: 'Credentials', href: '/credentials' },
          ...(credential.program
            ? [{ label: credential.program.title, href: credential.program.slug ? `/credentials/${credential.program.slug}` : undefined }]
            : []),
        ]}
        title={credential.title}
      >
        <Facts facts={facts} />
      </PageOpening>

      <SectionTabs
        label="On this page"
        here={{ title: credential.title, href: '#main' }}
        tabs={[
          ...(credential.narrative ? [{ label: 'What it was', href: '#about-title' }] : []),
          ...(credential.syllabus.length > 0 || credential.certificate ? [{ label: credential.syllabus.length > 0 ? 'Covered' : 'Certificate', href: '#covered-title' }] : []),
          ...(courses.length > 0 ? [{ label: 'Courses', href: '#courses-title' }] : []),
          ...(credential.skills.length > 0 ? [{ label: 'Skills', href: '#skills-title' }] : []),
          ...(projects.length > 0 ? [{ label: 'Put to use', href: '#projects-title' }] : []),
        ]}
      />

      {credential.narrative ? (
        <Band id="about-title" title="What it was" tone="raised">
          <Paragraphs text={credential.narrative} />
        </Band>
      ) : null}

      {credential.syllabus.length > 0 || credential.certificate ? (
        <Band id="covered-title" title={credential.syllabus.length > 0 ? 'What it covered' : 'The certificate'} surface="paper">
          <div className={credential.certificate && credential.syllabus.length > 0 ? styles.two : undefined}>
            {credential.syllabus.length > 0 ? (
              <ul className={styles.topics}>
                {credential.syllabus.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            ) : null}
            {credential.certificate ? <Certificate image={credential.certificate} title={credential.title} /> : null}
          </div>
        </Band>
      ) : null}

      {courses.length > 0 ? (
        <Band id="courses-title" title="Courses" surface="paper" tone="linen" lede={ordered(courses) ? 'In the order I completed them.' : null}>
          <ol className={`${styles.rows} ${ordered(courses) ? styles.path : ''}`}>
            {courses.map((course) => (
              <Row key={course.id} title={course.title} href={credentialHref(course)} meta={course.completedOn ? `Completed ${formatDay(course.completedOn)}` : null}>
                {course.certificate ? (
                  <div className={certificate.withThumbnails}>
                    <CertificateThumbnail image={course.certificate} />
                  </div>
                ) : null}
              </Row>
            ))}
          </ol>
        </Band>
      ) : null}

      {credential.skills.length > 0 ? (
        <Band id="skills-title" title="Skills it taught" tone="raised" lede="With what else taught them, and where I use them.">
          <ConnectionMap map={near} titles={{ left: 'Also taught by', middle: 'Skills it taught', right: 'Used in' }} />
        </Band>
      ) : null}

      {projects.length > 0 ? (
        <Band id="projects-title" title="Where those skills are used">
          <ul className={styles.rows}>
            {projects.map((project) => (
              <Row key={project.slug} title={project.title} href={project.href} meta={project.stateNote}>
                {project.summary ? <p>{project.summary}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      <PreviousNext label={programme ? `Other courses in ${programme.title}` : 'Other courses'} previous={neighbour(position - 1)} next={neighbour(position + 1)} />
    </article>
  )
}
