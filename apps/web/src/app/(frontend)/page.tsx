import Link from 'next/link'

import { labelFor, PROJECT_STATUSES, PROJECT_TIERS } from '@/content/options'
import { getProfile, listCredentialsGrouped, listFlagshipProjects } from '@/server/public-data'

import styles from './page.module.css'

// Static generation, regenerated on demand by the publish hooks and otherwise
// after 60 seconds. `expireTime` (next.config.ts) is the 300-second hard
// ceiling for withdrawals (ADR-0008 R3, ADR-0010 D2).
export const revalidate = 60

export default async function HomePage() {
  const [profile, flagships, credentials] = await Promise.all([
    getProfile(),
    listFlagshipProjects(),
    listCredentialsGrouped(),
  ])
  const courseCount = credentials.programs.reduce((total, program) => total + program.courses.length, 0)
  const recordCount = credentials.programs.length + courseCount + credentials.standalone.length

  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title" className={styles.name}>
          {profile?.name ?? 'PrinceHQ'}
        </h1>
        {profile?.positioningLine ? <p className={styles.positioning}>{profile.positioningLine}</p> : null}
        {profile?.nowLine ? (
          <p className={styles.now}>
            <span className={styles.label}>Now</span> <em>{profile.nowLine}</em>
          </p>
        ) : null}
      </section>

      {flagships.length > 0 ? (
        <section className={styles.section} aria-labelledby="work-title">
          <h2 id="work-title" className={styles.sectionTitle}>
            Flagship work
          </h2>
          <ol className={styles.catalogue}>
            {flagships.map((project) => (
              <li key={project.slug} className={styles.entry}>
                <p className={styles.label}>
                  {labelFor(PROJECT_TIERS, project.tier)} · {labelFor(PROJECT_STATUSES, project.status)}
                </p>
                <h3 className={styles.entryTitle}>
                  <Link href={`/work/${project.slug}`}>{project.title}</Link>
                </h3>
                {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {recordCount > 0 ? (
        <section className={styles.section} aria-labelledby="record-title">
          <h2 id="record-title" className={styles.sectionTitle}>
            The record
          </h2>
          <p className={styles.summary}>
            {credentials.programs.length} {credentials.programs.length === 1 ? 'program' : 'programs'} with {courseCount}{' '}
            {courseCount === 1 ? 'course' : 'courses'}, and {credentials.standalone.length} other{' '}
            {credentials.standalone.length === 1 ? 'credential' : 'credentials'}.
          </p>
          <p>
            <Link className={styles.more} href="/record">
              Read the record
            </Link>
          </p>
        </section>
      ) : null}
    </>
  )
}
