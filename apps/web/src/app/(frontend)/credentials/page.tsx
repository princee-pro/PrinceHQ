import type { Metadata } from 'next'

import { Band, Folded, PageOpening, Row, SkillLinks, learningStyles as styles } from '@/components/learning'
import { credentialsOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { formatDate, formatPeriod, plural, siteNameOf } from '@/content/format'
import { CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { ordered, programmesByCompletion } from '@/content/record'
import { credentialHref, getWings, listCredentialsGrouped, type PublicCredential } from '@/server/public-data'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Credentials',
  description: 'Programmes and courses, each with its issuer and, where one exists, a link to check it at the source.',
}

const when = (credential: PublicCredential): string | null =>
  credential.period ? formatPeriod(credential.period) : credential.completedOn ? formatDate(credential.completedOn) : null

/** What proves it: the issuer's own page, named. */
function Proof({ credential }: { credential: PublicCredential }) {
  if (!credential.verificationUrl) return null
  const site = siteNameOf(credential.verificationUrl)
  return (
    <p>
      <a href={credential.verificationUrl} rel="noopener noreferrer" aria-label={`Verify${site ? ` at ${site}` : ''}: ${credential.title}`}>
        Verify{site ? ` at ${site}` : ''}
      </a>
    </p>
  )
}

function CredentialRow({ credential }: { credential: PublicCredential }) {
  const state = credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null
  return (
    <Row title={credential.title} href={credentialHref(credential)} meta={[credential.issuer?.name, when(credential), state].filter(Boolean).join('. ')}>
      <Proof credential={credential} />
      <SkillLinks skills={credential.skills} label={`Skills from ${credential.title}`} />
    </Row>
  )
}

/** Every credential, by programme (ADR-0020: the page speaks the same language as the rest of the site). */
export default async function CredentialsPage() {
  const [wings, credentials] = await Promise.all([getWings(), listCredentialsGrouped()])
  // Courses run in the order they were completed, when that is known.
  const programmes = programmesByCompletion(credentials.programs).map((programme) => ({ ...programme, courses: ordered(programme.courses) ? [...programme.courses].reverse() : programme.courses }))
  const withCourses = programmes.filter((programme) => programme.courses.length > 0)
  const courses = withCourses.reduce((sum, programme) => sum + programme.courses.length, 0)
  const total = [...programmes, ...withCourses.flatMap((programme) => programme.courses), ...credentials.standalone]
  const checkable = total.filter((credential) => credential.verificationUrl).length

  return (
    <>
      <PageOpening
        trail={[]}
        title="Credentials"
        lede={wings.archive.intro ?? 'The programmes I have completed, the courses inside them, and a link to the issuer’s own page wherever one exists.'}
        art={wings.archive.drawing ? credentialsOpening() : null}
      />
      <SectionTabs
        label="On this page"
        here={{ title: 'Credentials', href: '#main' }}
        tabs={[
          ...(programmes.length > 0 ? [{ label: 'Overview', href: '#overview-title' }] : []),
          ...withCourses.map((programme) => ({ label: programme.title.replace(/\s+Professional Certificate$/, ''), href: `#programme-${programme.id}` })),
          ...(credentials.standalone.length > 0 ? [{ label: 'Single certificates', href: '#single-title' }] : []),
        ]}
      />

      {total.length === 0 ? (
        <Band id="none-title" title="Nothing published yet" surface="paper">
          <p className={styles.lede}>Certificates appear here once they are published.</p>
        </Band>
      ) : null}

      {programmes.length > 0 ? (
        <Band
          id="overview-title"
          title="Programmes"
          surface="paper"
          lede={`${plural(programmes.length, 'programme')}${courses > 0 ? ` with ${plural(courses, 'course')} listed inside` : ''}. ${checkable} of the ${total.length} entries can be checked at the issuer.`}
        >
          <ul className={styles.rows}>
            {programmes.map((programme) => (
              <CredentialRow key={programme.id} credential={programme} />
            ))}
          </ul>
        </Band>
      ) : null}

      {withCourses.map((programme) => (
        <Band
          key={programme.id}
          id={`programme-${programme.id}`}
          title={programme.title}
          surface="paper"
          tone="linen"
          lede={`${plural(programme.courses.length, 'course')}${ordered(programme.courses) ? ', in the order I completed them' : ''}.`}
        >
          <ol className={`${styles.rows} ${ordered(programme.courses) ? styles.path : ''}`}>
            {programme.courses.map((course) => (
              <CredentialRow key={course.id} credential={course} />
            ))}
          </ol>
        </Band>
      ))}

      {credentials.standalone.length > 0 ? (
        <Band id="single-title" title="Single certificates">
          <Folded
            className={styles.rows}
            items={credentials.standalone.map((credential) => (
              <CredentialRow key={credential.id} credential={credential} />
            ))}
          />
        </Band>
      ) : null}
    </>
  )
}
