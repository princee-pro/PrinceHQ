import Link from 'next/link'

import { JourneyMap } from '@/components/journey/JourneyMap'
import { Band, learningStyles as styles, PageOpening, Row } from '@/components/learning'
import { experienceOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { formatDate, formatPeriod, plural } from '@/content/format'
import { ENGAGEMENT_TYPES, labelFor, WORK_MODES } from '@/content/options'
import { standing } from '@/content/projects'
import { programmesByCompletion } from '@/content/record'
import { credentialHref, getJourney, getWings, listCredentialsGrouped, listEducation, listExperience, listProjects, studiesOf } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/experience', {
  title: 'Experience',
  description: 'Four roles with their dates, and the study, training and projects that ran beside them.',
})

const sentence = (parts: (string | null | undefined)[]): string => parts.filter(Boolean).join('. ')

// The whole background on one page (S4-B, ADR-0020): the roles first, because
// that is what most visitors come for, then everything that ran beside them.
export default async function RecordPage() {
  const [wings, journey, education, experience, credentials, projects] = await Promise.all([
    getWings(),
    getJourney(),
    listEducation(),
    listExperience(),
    listCredentialsGrouped(),
    listProjects(),
  ])
  const studies = studiesOf(education, credentials.programs)
  const credentialList = [...programmesByCompletion(credentials.programs), ...credentials.standalone.map((credential) => ({ ...credential, courses: [] }))]
  // The designs that are not built yet stay in the library.
  const built = projects.filter((project) => project.tier !== 'lab')

  return (
    <>
      <PageOpening
        trail={[]}
        title="Experience"
        lede={wings.record.intro ?? 'Work, study, training and projects in one place, with their dates.'}
        art={wings.record.drawing && journey.bars.length > 0 ? experienceOpening(journey) : null}
      >
        <ul className={`${styles.skillLinks} ${styles.openingLinks}`}>
          <li>
            <Link href="/cv">Read it as a one-page CV</Link>
          </li>
        </ul>
      </PageOpening>

      <SectionTabs
        label="On this page"
        here={{ title: 'Experience', href: '#main' }}
        tabs={[
          ...(experience.length > 0 ? [{ label: 'Roles', href: '#roles' }] : []),
          ...(journey.bars.length > 0 ? [{ label: 'The journey', href: '#journey' }] : []),
          ...(studies.length > 0 ? [{ label: 'Education', href: '#studies' }] : []),
          ...(credentialList.length > 0 ? [{ label: 'Training', href: '#training' }] : []),
          ...(built.length > 0 ? [{ label: 'Projects', href: '#built' }] : []),
        ]}
      />

      {experience.length > 0 ? (
        <Band id="roles" title="Roles" surface="paper">
          <ul className={styles.rows}>
            {experience.map((entry) => (
              <Row
                key={entry.slug ?? entry.role}
                title={entry.role}
                href={entry.slug ? `/experience/${entry.slug}` : null}
                meta={sentence([
                  entry.confidentialOrganization ? 'Confidential organisation' : entry.organization?.name,
                  entry.period ? formatPeriod(entry.period) : null,
                  [labelFor(ENGAGEMENT_TYPES, entry.engagementType), labelFor(WORK_MODES, entry.mode).toLowerCase()].filter(Boolean).join(', '),
                ])}
              >
                {entry.summary ? <p>{entry.summary}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      {journey.bars.length > 0 ? (
        <Band id="journey" title="Side by side" tone="raised" lede="Study, work and training on one line of time. Several of them ran at once.">
          <JourneyMap journey={journey} />
        </Band>
      ) : null}

      {studies.length > 0 ? (
        <Band id="studies" title="Education" surface="paper" tone="linen">
          <ul className={styles.rows}>
            {studies.map((study) => (
              <Row key={study.key} title={study.title} href={study.href} meta={sentence([study.institution, study.status])}>
                {study.period ? <p>{formatPeriod(study.period)}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      {credentialList.length > 0 ? (
        <Band id="training" title="Training" surface="paper">
          <ul className={styles.rows}>
            {credentialList.map((credential) => (
              <Row key={credential.id} title={credential.title} href={credentialHref(credential)} meta={credential.issuer?.name}>
                <p>
                  {sentence([
                    credential.period ? formatPeriod(credential.period) : credential.completedOn ? formatDate(credential.completedOn) : null,
                    credential.courses.length > 0 ? plural(credential.courses.length, 'course') : null,
                  ])}
                </p>
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      {built.length > 0 ? (
        <Band
          id="built"
          title="Projects"
          lede={projects.length > built.length ? `The ones that exist. The library holds ${projects.length} in all, with the designs I have not built yet.` : undefined}
        >
          <ul className={styles.rows}>
            {built.map((project) => (
              <Row key={project.slug} title={project.title} href={`/projects/${project.slug}`} meta={standing(project)}>
                {project.summary ? <p>{project.summary}</p> : null}
              </Row>
            ))}
          </ul>
          <p className={styles.after}>
            <Link href="/projects">Open the library</Link>
          </p>
        </Band>
      ) : null}
    </>
  )
}
