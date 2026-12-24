import type { Metadata } from 'next'

import { Breadcrumb } from '@/components/learning'
import { formatDate, formatPeriod } from '@/content/format'
import {
  CREDENTIAL_STATUSES,
  ENGAGEMENT_TYPES,
  labelFor,
  WORK_MODES,
} from '@/content/options'
import { fileSize } from '@/content/materials'
import { groupSkills } from '@/content/skill-groups'
import { byCompletion, programmesByCompletion } from '@/content/record'
import {
  getAbout,
  getContactPublic,
  getCvMaterial,
  getProfile,
  getProfiles,
  getSiteSettings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listSkills,
  type PublicCredential,
  studiesOf,
} from '@/server/public-data'

import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'CV', description: 'My CV, made from the same record as the rest of the site. Print it or save it as a PDF.' }

function credentialLine(credential: PublicCredential): string {
  return [
    credential.issuer?.name,
    credential.period ? formatPeriod(credential.period) : credential.completedOn ? formatDate(credential.completedOn) : null,
    credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null,
  ]
    .filter(Boolean)
    .join(', ')
}

// A print-ready CV from published, public records only (P2-01 section 10).
// It never shows a phone number, a street address or the private email
// address: contact goes through the contact page. Dates are the owner's own
// (ADR-0018); entries follow the owner's order, education the latest first.
export default async function CvPage() {
  const [profile, settings, about, contact, profiles, experience, education, credentials, skills, file] = await Promise.all([
    getProfile(),
    getSiteSettings(),
    getAbout(),
    getContactPublic(),
    getProfiles(),
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
    listSkills(),
    getCvMaterial(),
  ])
  const name = settings?.ownerName ?? profile?.name ?? 'Curriculum vitae'
  const location = about?.location ?? profile?.location ?? null
  const skillGroups = groupSkills(skills)
  const studies = studiesOf(education, credentials.programs).filter((study) => study.onCv)
  // As in the CV itself: a programme listed under Education is not listed twice.
  const programmes = programmesByCompletion(credentials.programs).filter((programme) => !programme.listInEducation)
  const standalone = [...credentials.standalone].sort(byCompletion)
  const hasCredentials = programmes.length > 0 || standalone.length > 0

  return (
    <>
      <div className={styles.screenOnly}>
        <Breadcrumb trail={[{ label: 'Experience', href: '/experience' }]} />
        {file?.download ? (
          <a className={styles.download} href={file.download.url} download={file.download.name}>
            Download my CV
            <span>
              {[file.download.type, fileSize(file.download.bytes), file.date ? formatDate(file.date) : null].filter(Boolean).join(', ')}
            </span>
          </a>
        ) : null}
        {/* Shown by the enhancement layer, which makes it work. */}
        <button className={styles.print} type="button" data-print-page="" hidden>
          Print or save as PDF
        </button>
        <p className={styles.printNote}>
          Print or save as PDF: use your browser&apos;s Print command (Ctrl+P, or ⌘P on a Mac) and choose “Save as PDF”
          as the printer. The page is laid out for A4.
        </p>
      </div>

      <article className={styles.cv}>
        <header className={styles.head}>
          <h1 className={styles.name}>{name}</h1>
          {profile?.positioningLine ? <p className={styles.positioning}>{profile.positioningLine}</p> : null}
          <p className={styles.contactLine}>
            {[location, contact.timezoneLabel].filter(Boolean).join(', ')}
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
                <p className={styles.meta}>
                  {[
                    entry.period ? formatPeriod(entry.period) : null,
                    [labelFor(ENGAGEMENT_TYPES, entry.engagementType), labelFor(WORK_MODES, entry.mode).toLowerCase()].filter(Boolean).join(', '),
                    entry.location,
                  ]
                    .filter(Boolean)
                    .join('. ')}
                </p>
                {entry.summary ? <p>{entry.summary}</p> : null}
              </div>
            ))}
          </section>
        ) : null}

        {studies.length > 0 ? (
          <section className={styles.section} aria-labelledby="cv-education">
            <h2 id="cv-education" className={styles.sectionTitle}>
              Education
            </h2>
            {studies.map((study) => (
              <div key={study.key} className={styles.entry}>
                <div className={styles.entryHead}>
                  <h3 className={styles.entryTitle}>
                    {study.title}
                    {study.institution ? `, ${study.institution}` : ''}
                  </h3>
                </div>
                <p className={styles.meta}>
                  {[study.period ? formatPeriod(study.period) : null, study.programme, study.status].filter(Boolean).join('. ')}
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
                        {course.completedOn ? <span className={styles.when}> ({formatDate(course.completedOn)})</span> : null}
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
              Skills
            </h2>
            <dl className={styles.skills}>
              {skillGroups.map((group) => (
                <div key={group.label}>
                  <dt>{group.label}</dt>
                  <dd>{group.skills.map((skill) => skill.name).join(', ')}</dd>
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
    </>
  )
}
