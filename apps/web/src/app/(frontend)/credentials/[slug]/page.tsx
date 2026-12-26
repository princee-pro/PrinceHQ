import type { Metadata } from 'next'
import { cache } from 'react'

import { Band, ConnectionMap, Facts, learningStyles as styles, PageOpening, Paragraphs, PreviousNext, PutToUse, Row, SkillLinks } from '@/components/learning'
import { programmeOpening, teachingOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { formatDay, formatPeriod } from '@/content/format'
import { neighbourhood } from '@/content/learning-map'
import { CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { putToUse, stepsOf } from '@/content/programme'
import { ordered } from '@/content/record'
import { credentialHref, getCredentialBySlug, getLearning, listCredentialExhibitSlugs } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'
import { Certificate, CertificateThumbnail } from '@/components/credentials/Certificate'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const loadCredential = cache(getCredentialBySlug)

export async function generateStaticParams() {
  const slugs = await listCredentialExhibitSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const credential = await loadCredential((await params).slug)
  return credential ? shared(`/credentials/${credential.slug}`, { title: credential.title, description: credential.narrative?.split('\n')[0] ?? (credential.issuer ? `${credential.title}, ${credential.issuer.name}.` : undefined) }) : {}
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

  // "Also taught by" means somewhere else: a programme's own courses are its steps, below.
  const near = neighbourhood(credential.skills, learning.sources, learning.uses, { leave: [credential, ...courses].map(({ id }) => `c${id}`), limit: 8 })
  const steps = stepsOf(courses)
  const art = courses.length > 0 || credential.kind === 'program' ? (programmeOpening(courses) ?? teachingOpening(near)) : null

  // The owner's own links first, then what shares the most skills with it.
  const uses = putToUse(learning.projects, credential.skills, new Set(credential.relatedProjects.map((project) => project.slug)))
  const used = uses.built.length + uses.designs.length > 0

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
        art={art}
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
          ...(used ? [{ label: 'Put to use', href: '#projects-title' }] : []),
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
        <Band id="courses-title" title="Courses" surface="paper" tone="linen" lede={ordered(courses) ? 'In the order I finished them, with what each one added.' : 'With what each one is about.'}>
          <ol className={`${styles.rows} ${ordered(courses) ? styles.path : ''}`}>
            {steps.map(({ course, adds, again }) => (
              <Row key={course.id} title={course.title} href={credentialHref(course)} meta={course.completedOn ? `Completed ${formatDay(course.completedOn)}` : null}>
                {adds.length + again.length > 0 || course.certificate ? (
                  <div className={`${styles.step} ${course.certificate ? styles.stepWithPicture : ''}`}>
                    <div className={styles.stepSkills}>
                      <SkillLinks skills={adds} label={`What ${course.title} added`} />
                      {again.length > 0 ? <p className={styles.quiet}>Again: {again.map((skill) => skill.name).join(', ')}</p> : null}
                    </div>
                    {course.certificate ? <CertificateThumbnail image={course.certificate} /> : null}
                  </div>
                ) : null}
              </Row>
            ))}
          </ol>
        </Band>
      ) : null}

      {credential.skills.length > 0 ? (
        <Band id="skills-title" title="Skills it taught" tone="raised" lede={near.sources.length > 0 ? 'With where else I learned them, and where I use them.' : 'With where I use them.'}>
          <ConnectionMap map={near} titles={{ left: 'Also learned in', middle: 'Skills it taught', right: 'Used in' }} />
        </Band>
      ) : null}

      {used ? (
        <Band id="projects-title" title="Put to use" lede="My own projects, with what each one takes from here.">
          <PutToUse {...uses} />
        </Band>
      ) : null}

      <PreviousNext label={programme ? `Other courses in ${programme.title}` : 'Other courses'} previous={neighbour(position - 1)} next={neighbour(position + 1)} />
    </article>
  )
}
