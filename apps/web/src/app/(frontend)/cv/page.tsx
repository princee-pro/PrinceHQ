import type { Metadata } from 'next'

import { Trail, trailTo } from '@/components/strata/Frame'
import ui from '@/components/strata/ui.module.css'
import { formatDate } from '@/content/format'
import {
  CREDENTIAL_STATUSES,
  DISCIPLINES,
  EDUCATION_STATUSES,
  ENGAGEMENT_TYPES,
  labelFor,
} from '@/content/options'
import { byCompletion, programmesByCompletion } from '@/content/record'
import {
  getAbout,
  getContactPublic,
  getProfile,
  getProfiles,
  getSiteSettings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listSkills,
  type PublicCredential,
} from '@/server/public-data'

import { PageFrame } from '../_components/frame'
import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'Curriculum vitae' }

function credentialLine(credential: PublicCredential): string {
  return [
    credential.issuer?.name,
    credential.completedOn ? formatDate(credential.completedOn) : null,
    credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

// A print-ready CV from published, public records only (P2-01 section 10).
// It never shows a phone number, a street address or the private email
// address: contact goes through the Correspondence desk. ADR-0013: no date
// or period for work or education; entries follow the owner's order, and
// only credentials show their completion date.
export default async function CvPage() {
  const [profile, settings, about, contact, profiles, experience, education, credentials, skills] = await Promise.all([
    getProfile(),
    getSiteSettings(),
    getAbout(),
    getContactPublic(),
    getProfiles(),
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
    listSkills(),
  ])
  const name = settings?.ownerName ?? profile?.name ?? 'Curriculum vitae'
  const location = about?.location ?? profile?.location ?? null
  const skillGroups = [
    ...DISCIPLINES.map((discipline) => ({
      label: discipline.label,
      skills: skills.filter((skill) => skill.kind === 'skill' && skill.discipline === discipline.value).map((skill) => skill.name),
    })),
    { label: 'Tools', skills: skills.filter((skill) => skill.kind === 'tool').map((skill) => skill.name) },
  ].filter((group) => group.skills.length > 0)
  const programmes = programmesByCompletion(credentials.programs)
  const standalone = [...credentials.standalone].sort(byCompletion)
  const hasCredentials = programmes.length > 0 || standalone.length > 0

  return (
    <PageFrame wing="record" page="Curriculum vitae" tone="paper">
      <div className={`${ui.wrap} ${styles.screenOnly}`}>
        <Trail crumbs={trailTo('record', 'Curriculum vitae')} />
        <p className={styles.printNote}>
          Print or save as PDF: use your browser&apos;s Print command (Ctrl+P, or ⌘P on a Mac) and choose “Save as PDF”
          as the printer. The page is laid out for A4.
        </p>
      </div>

      <div className={`${ui.wrap} ${ui.body}`}>
        <article className={styles.cv}>
          <header className={styles.head}>
            <h1 className={styles.name}>{name}</h1>
            {profile?.positioningLine ? <p className={styles.positioning}>{profile.positioningLine}</p> : null}
            <p className={styles.contactLine}>
              {[location, contact.timezoneLabel].filter(Boolean).join(' · ')}
            </p>
            {profiles.length > 0 ? (
              <ul className={styles.links} aria-label="Profiles">
                {profiles.map((link) => (
                  <li key={`${link.network}-${link.url}`}>
                    <a href={link.url} rel="me noopener noreferrer">
                      {link.network}
                    </a>{' '}
                    <span className={styles.url}>{link.url.replace(/^https?:\/\//, '')}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          {experience.length > 0 ? (
            <section className={styles.section} aria-labelledby="cv-experience">
              <h2 id="cv-experience" className={styles.sectionTitle}>
                Experience
              </h2>
              {experience.map((entry, index) => (
                <div key={`${entry.role}-${index}`} className={styles.entry}>
                  <div className={styles.entryHead}>
                    <h3 className={styles.entryTitle}>
                      {entry.role}
                      {entry.confidentialOrganization
                        ? ', confidential organisation'
                        : entry.organization
                          ? `, ${entry.organization.name}`
                          : ''}
                    </h3>
                  </div>
                  {entry.engagementType ? (
                    <p className={styles.meta}>{labelFor(ENGAGEMENT_TYPES, entry.engagementType)}</p>
                  ) : null}
                  {entry.summary ? <p>{entry.summary}</p> : null}
                </div>
              ))}
            </section>
          ) : null}

          {education.length > 0 ? (
            <section className={styles.section} aria-labelledby="cv-education">
              <h2 id="cv-education" className={styles.sectionTitle}>
                Education
              </h2>
              {education.map((entry, index) => (
                <div key={`${entry.title}-${index}`} className={styles.entry}>
                  <div className={styles.entryHead}>
                    <h3 className={styles.entryTitle}>
                      {entry.title}
                      {entry.institution ? `, ${entry.institution.name}` : ''}
                    </h3>
                  </div>
                  <p className={styles.meta}>
                    {[entry.programme, labelFor(EDUCATION_STATUSES, entry.status)].filter(Boolean).join(' · ')}
                  </p>
                </div>
              ))}
            </section>
          ) : null}

          {hasCredentials ? (
            <section className={styles.section} aria-labelledby="cv-credentials">
              <h2 id="cv-credentials" className={styles.sectionTitle}>
                Credentials
              </h2>
              {programmes.map((program) => (
                <div key={program.id} className={styles.entry}>
                  <h3 className={styles.entryTitle}>{program.title}</h3>
                  <p className={styles.meta}>{credentialLine(program)}</p>
                  {program.courses.length > 0 ? (
                    <ul className={styles.courses}>
                      {program.courses.map((course) => (
                        <li key={course.id}>
                          {course.title}
                          {course.completedOn ? <span className={styles.when}> · {formatDate(course.completedOn)}</span> : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
              {standalone.map((credential) => (
                <div key={credential.id} className={styles.entry}>
                  <h3 className={styles.entryTitle}>{credential.title}</h3>
                  <p className={styles.meta}>{credentialLine(credential)}</p>
                </div>
              ))}
            </section>
          ) : null}

          {skillGroups.length > 0 ? (
            <section className={styles.section} aria-labelledby="cv-skills">
              <h2 id="cv-skills" className={styles.sectionTitle}>
                Skills and tools
              </h2>
              <dl className={styles.skills}>
                {skillGroups.map((group) => (
                  <div key={group.label}>
                    <dt>{group.label}</dt>
                    <dd>{group.skills.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          {contact.bookingUrl ? (
            <p className={styles.footnote}>
              {contact.bookingLabel ?? 'Book a conversation'}:{' '}
              <a href={contact.bookingUrl} rel="noopener">
                {contact.bookingUrl.replace(/^https?:\/\//, '')}
              </a>
            </p>
          ) : null}
        </article>
      </div>
    </PageFrame>
  )
}
