import Link from 'next/link'
import type { ReactNode } from 'react'

import { kit, PageHead } from '@/components/kit'
import { formatDate, formatPeriod } from '@/content/format'
import { fileSize } from '@/content/materials'
import { CREDENTIAL_STATUSES, ENGAGEMENT_TYPES, labelFor, LANGUAGE_LEVELS, WORK_MODES } from '@/content/options'
import { byCompletion, programmesByCompletion, proofWords } from '@/content/record'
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

/** One line of the record: what and when, then where, then what it was. */
function Entry({ date, title, place, children }: { date: string | null; title: ReactNode; place?: string | null; children?: ReactNode }) {
  return (
    <div className={styles.entry}>
      <div className={styles.top}>
        <h3>{title}</h3>
        {date ? <p className={styles.when}>{date}</p> : null}
      </div>
      {place ? <p className={styles.place}>{place}</p> : null}
      {children}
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
        <PageHead
          trail={[]}
          title="CV"
          lede="My record on one page. Every role, project and certificate links to the page that explains it."
          aside={
            <div className={styles.actions}>
              {file?.download ? (
                <a className={kit.button} href={file.download.url} download={file.download.name}>
                  Download my CV ({[file.download.type, fileSize(file.download.bytes)].filter(Boolean).join(', ')})
                </a>
              ) : null}
              {/* Shown by the enhancement layer, which makes it work. */}
              <button className={file?.download ? kit.outline : kit.button} type="button" data-print-page="" hidden>
                Print or save as PDF
              </button>
            </div>
          }
        />
      </div>

      <div className={styles.desk} data-surface="paper">
        <article className={styles.cv} aria-label={`CV of ${name}`}>
          <header className={styles.head}>
            <div>
              <h2 className={styles.name}>{name}</h2>
              {profile?.title ? <p className={styles.role}>{profile.title}</p> : null}
              {profile?.cvSummary ?? profile?.positioningLine ? <p className={styles.summary}>{profile?.cvSummary ?? profile?.positioningLine}</p> : null}
            </div>
            <div className={styles.contact}>
              <p>{[location, zone].filter(Boolean).join(', ')}</p>
              {links.map((link) => (
                <p key={link.url}>
                  <a href={link.url} rel="me noopener noreferrer">
                    {link.url.replace(/^https?:\/\/(?:www\.)?/, '').replace(/\/$/, '')}
                  </a>
                </p>
              ))}
            </div>
          </header>

          <div className={styles.columns}>
            <div>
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

              {projects.length > 0 ? (
                <Part id="cv-projects" title="Selected projects">
                  {projects.map((project) => (
                    <Entry key={project.slug} date={null} title={<Link href={`/projects/${project.slug}`}>{project.title}</Link>}>
                      <p>{project.line}</p>
                    </Entry>
                  ))}
                </Part>
              ) : null}
            </div>

            <div>
              {studies.length > 0 ? (
                <Part id="cv-education" title="Education">
                  {studies.map((study) => (
                    <Entry key={study.key} date={null} title={study.href ? <Link href={study.href}>{study.title}</Link> : study.title} place={sentence(study.institution, study.programme && !study.title.includes(study.programme) ? study.programme : null)}>
                      <p className={styles.when}>{sentence(study.period ? formatPeriod(study.period) : null, study.status.toLowerCase())}</p>
                    </Entry>
                  ))}
                </Part>
              ) : null}

              {training.length > 0 ? (
                <Part id="cv-credentials" title="Certificates and training">
                  {training.map((credential) => (
                    <Entry key={credential.id} date={null} title={credential.exhibit && credential.slug ? <Link href={`/credentials/${credential.slug}`}>{credential.title}</Link> : credential.title} place={sentence(credential.issuer?.name, when(credential))}>
                      {/* What a reader can check today, and nothing that is not there yet. */}
                      <p className={styles.proof}>{proofWords(credential)}</p>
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
            </div>
          </div>
        </article>
      </div>
    </>
  )
}
