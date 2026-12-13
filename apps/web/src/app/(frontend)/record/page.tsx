import type { Metadata } from 'next'

import { CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { listCredentialsGrouped, type PublicCredential } from '@/server/public-data'

import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'Record' }

function CredentialDetails({ credential }: { credential: PublicCredential }) {
  return (
    <dl className={styles.details}>
      <div>
        <dt>Status</dt>
        <dd>{labelFor(CREDENTIAL_STATUSES, credential.status)}</dd>
      </div>
      {credential.issuer ? (
        <div>
          <dt>Issuer</dt>
          <dd>{credential.issuer.name}</dd>
        </div>
      ) : null}
      {credential.credentialId ? (
        <div>
          <dt>ID</dt>
          <dd>{credential.credentialId}</dd>
        </div>
      ) : null}
      {credential.verificationUrl ? (
        <div>
          <dt>Verify</dt>
          <dd>
            <a href={credential.verificationUrl} rel="noopener noreferrer">
              Verification page
            </a>
          </dd>
        </div>
      ) : null}
    </dl>
  )
}

export default async function RecordPage() {
  const { programs, standalone } = await listCredentialsGrouped()

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Record</h1>

      {programs.map((program) => (
        <section key={program.id} className={styles.program} aria-labelledby={`program-${program.id}`}>
          <p className={styles.label}>Program</p>
          <h2 id={`program-${program.id}`} className={styles.programTitle}>
            {program.title}
          </h2>
          <CredentialDetails credential={program} />
          {program.courses.length > 0 ? (
            <ol className={styles.courses}>
              {program.courses.map((course) => (
                <li key={course.id} className={styles.course}>
                  <h3 className={styles.courseTitle}>{course.title}</h3>
                  <CredentialDetails credential={course} />
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      ))}

      {standalone.length > 0 ? (
        <section className={styles.program} aria-labelledby="other-credentials">
          <h2 id="other-credentials" className={styles.programTitle}>
            Other credentials
          </h2>
          <ol className={styles.courses}>
            {standalone.map((credential) => (
              <li key={credential.id} className={styles.course}>
                <h3 className={styles.courseTitle}>{credential.title}</h3>
                <CredentialDetails credential={credential} />
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {programs.length === 0 && standalone.length === 0 ? (
        <p className={styles.empty}>No published records yet.</p>
      ) : null}
    </div>
  )
}
