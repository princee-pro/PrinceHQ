import Link from 'next/link'
import type { ReactNode } from 'react'

import { learningStyles, PageOpening } from '@/components/learning'
import { cvOpening } from '@/components/openings'
import { formatDate, formatPeriod } from '@/content/format'
import { fileSize } from '@/content/materials'
import { CREDENTIAL_STATUSES, ENGAGEMENT_TYPES, labelFor, LANGUAGE_LEVELS, WORK_MODES } from '@/content/options'
import { byCompletion, programmesByCompletion } from '@/content/record'
import { groupSkills } from '@/content/skill-groups'
import {
  getAbout,
  getContactPublic,
  getCvMaterial,
  getProfile,
  getProfiles,
  getSiteSettings,
  listCredentialsGrouped,
  listCvProjects,
  listEducation,
  listExperience,
  listSkills,
  type PublicCredential,
  studiesOf,
} from '@/server/public-data'

import styles from './page.module.css'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/cv', { title: 'CV', description: 'My CV, made from the same record as the rest of the site. Download it, print it or read it here.' })

/** The profiles a CV should carry. The others stay on the contact page. */
const CV_PROFILES = ['LinkedIn', 'GitHub', 'Kaggle', 'Hugging Face', 'Credly']

const when = (credential: PublicCredential): string | null =>
  credential.period ? formatPeriod(credential.period) : credential.completedOn ? formatDate(credential.completedOn) : credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.part} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

/** One line of the record: when on the left, what on the right. */
function Entry({ date, title, place, children }: { date: string | null; title: ReactNode; place?: string | null; children?: ReactNode }) {
  return (
    <div className={styles.entry}>
      <p className={styles.when}>{date}</p>
      <div>
        <h3>{title}</h3>
        {place ? <p className={styles.place}>{place}</p> : null}
        {children}
      </div>
    </div>
  )
}

const sentence = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(', ') || null

// The CV, from published, public records only (P2-01 section 10, S6-D). It
// never shows a phone number, a street address or the private email address:
// contact goes through the contact page. Dates are the owner's own
// (ADR-0018); entries follow his order, education the latest first. The PDF he
// offers is this page, printed.
export default async function CvPage() {
  const [profile, settings, about, contact, profiles, experience, education, credentials, skills, projects, file] = await Promise.all([
    getProfile(),
    getSiteSettings(),
    getAbout(),
    getContactPublic(),
    getProfiles(),
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
    listSkills(),
    listCvProjects(),
    getCvMaterial(),
  ])
  const name = settings?.ownerName ?? profile?.name ?? 'Curriculum vitae'
  const location = about?.location ?? profile?.location ?? null
  const zone = contact.timezoneLabel?.match(/UTC\S*/)?.[0] ?? null
  const skillGroups = groupSkills(skills)
  const studies = studiesOf(education, credentials.programs).filter((study) => study.onCv)
  // As in the CV itself: a programme listed under Education is not listed twice.
  const training = [...programmesByCompletion(credentials.programs).filter((programme) => !programme.listInEducation), ...[...credentials.standalone].sort(byCompletion).map((credential) => ({ ...credential, courses: [] }))]
  const links = profiles.filter((link) => CV_PROFILES.includes(link.network))

  return (
    <>
      <div data-print="hide">
        <PageOpening trail={[{ label: 'Experience', href: '/experience' }]} title="CV" art={cvOpening()} lede="The short version, made from the same record as the rest of this site. Every line of it can be opened somewhere here.">
          <div className={styles.actions}>
            {file?.download ? (
              <a className={styles.download} href={file.download.url} download={file.download.name}>
                Download my CV
                <span>{[file.download.type, fileSize(file.download.bytes), file.date ? formatDate(file.date) : null].filter(Boolean).join(', ')}</span>
              </a>
            ) : null}
            {/* Shown by the enhancement layer, which makes it work. */}
            <button className={file?.download ? styles.quiet : styles.download} type="button" data-print-page="" hidden>
              Print or save as PDF
            </button>
          </div>
        </PageOpening>
      </div>

      <div className={`${learningStyles.band} ${styles.desk}`} data-surface="paper">
        <article className={styles.cv} aria-label={`CV of ${name}`}>
          <header className={styles.head}>
            <h2 className={styles.name}>{name}</h2>
            {profile?.title ? <p className={styles.role}>{profile.title}</p> : null}
            <p className={styles.contact}>
              {[location, zone].filter(Boolean).join(', ')}
              {links.map((link) => (
                <span key={link.url}>
                  <a href={link.url} rel="me noopener noreferrer">
                    {link.url.replace(/^https?:\/\/(?:www\.)?/, '').replace(/\/$/, '')}
                  </a>
                </span>
              ))}
            </p>
            {profile?.cvSummary ?? profile?.positioningLine ? <p className={styles.summary}>{profile?.cvSummary ?? profile?.positioningLine}</p> : null}
          </header>

          {experience.length > 0 ? (
            <Part id="cv-experience" title="Experience">
              {experience.map((entry, index) => (
                <Entry
                  key={`${entry.role}-${index}`}
                  date={entry.period ? formatPeriod(entry.period) : null}
                  title={
                    <>
                      {entry.slug ? <Link href={`/experience/${entry.slug}`}>{entry.role}</Link> : entry.role}
                      {entry.confidentialOrganization ? ', confidential organisation' : entry.organization ? `, ${entry.organization.name}` : ''}
                    </>
                  }
                  place={sentence(labelFor(ENGAGEMENT_TYPES, entry.engagementType), labelFor(WORK_MODES, entry.mode).toLowerCase(), entry.location)}
                >
                  {entry.methods.length > 0 ? (
                    <ul>
                      {entry.methods.map((method) => (
                        <li key={method}>{method}</li>
                      ))}
                    </ul>
                  ) : entry.summary ? (
                    <p>{entry.summary}</p>
                  ) : null}
                </Entry>
              ))}
            </Part>
          ) : null}

          {studies.length > 0 ? (
            <Part id="cv-education" title="Education">
              {studies.map((study) => (
                <Entry key={study.key} date={study.period ? formatPeriod(study.period) : null} title={study.href ? <Link href={study.href}>{study.title}</Link> : study.title} place={sentence(study.institution, study.programme && !study.title.includes(study.programme) ? study.programme : null, study.status.toLowerCase())} />
              ))}
            </Part>
          ) : null}

          {projects.length > 0 ? (
            <Part id="cv-projects" title="Selected projects">
              {projects.map((project) => (
                <div key={project.slug} className={styles.entry}>
                  <h3 className={styles.project}>
                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                  </h3>
                  <p>{project.line}</p>
                </div>
              ))}
            </Part>
          ) : null}

          {training.length > 0 ? (
            <Part id="cv-credentials" title="Certificates and training">
              {training.map((credential) => (
                <Entry key={credential.id} date={when(credential)} title={credential.exhibit && credential.slug ? <Link href={`/credentials/${credential.slug}`}>{credential.title}</Link> : credential.title} place={credential.issuer?.name}>
                  {credential.courses.length > 0 ? <p>{credential.courses.map((course) => course.title).join('; ')}.</p> : null}
                </Entry>
              ))}
            </Part>
          ) : null}

          {skillGroups.length > 0 ? (
            <Part id="cv-skills" title="Skills">
              <dl>
                {skillGroups.map((group) => (
                  <div key={group.label} className={styles.entry}>
                    <dt>{group.label}</dt>
                    <dd>{group.skills.map((skill) => skill.name).join(', ')}</dd>
                  </div>
                ))}
                {about && about.languages.length > 0 ? (
                  <div className={styles.entry}>
                    <dt>Languages</dt>
                    <dd>{about.languages.map(({ language, level }) => `${language} (${labelFor(LANGUAGE_LEVELS, level).toLowerCase()})`).join(', ')}</dd>
                  </div>
                ) : null}
              </dl>
            </Part>
          ) : null}
        </article>
      </div>
    </>
  )
}
