import type { Metadata } from 'next'
import Link from 'next/link'

import ui from '@/components/strata/ui.module.css'
import { VerifyStamp } from '@/components/strata/VerifyStamp'
import { formatDay, machineDate, plural } from '@/content/format'
import { CREDENTIAL_KINDS, CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { byCompletion, programmesByCompletion } from '@/content/record'
import { getWings, listCredentialsGrouped, type PublicCredential, type PublicProgram } from '@/server/public-data'

import { PageFrame } from '../_components/frame'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'Archive of credentials' }

/** Two empty drawers below the filled ones: the cabinet has room to grow. */
const RESERVED_DRAWERS = 2

function Completed({ credential }: { credential: PublicCredential }) {
  if (credential.completedOn) {
    return <time dateTime={machineDate(credential.completedOn)}>{formatDay(credential.completedOn)}</time>
  }
  return <>{labelFor(CREDENTIAL_STATUSES, credential.status)}</>
}

/** The programme's (or the single credential's) own card at the front of its drawer, with the stamp beside it. */
function ExhibitCard({ credential }: { credential: PublicCredential }) {
  return (
    <div className={styles.front}>
      <article className={styles.exhibit}>
        <p className={styles.exhibitTab}>
          {credential.exhibit ? 'Exhibit · ' : null}
          {labelFor(CREDENTIAL_KINDS, credential.kind)}
        </p>
        <h2 className={styles.exhibitTitle}>
          {credential.exhibit && credential.slug ? (
            <Link href={`/archive/${credential.slug}`}>{credential.title}</Link>
          ) : (
            credential.title
          )}
        </h2>
        <p className={styles.exhibitMeta}>
          {credential.issuer ? <span>Issuer · {credential.issuer.name}</span> : null}
          <span>
            {credential.completedOn ? 'Completed · ' : null}
            <Completed credential={credential} />
          </span>
          {credential.credentialId ? <span>ID {credential.credentialId}</span> : null}
        </p>
      </article>
      {credential.verificationUrl ? (
        <a className={styles.stamp} href={credential.verificationUrl} rel="noopener noreferrer">
          <span className={ui.srOnly}>Verify {credential.title} at its source</span>
          <VerifyStamp tone="stamp" />
        </a>
      ) : null}
    </div>
  )
}

/** A course's index card: number, title, date, ID (when published) and its verification link. */
function IndexCard({ credential, number }: { credential: PublicCredential; number: number }) {
  return (
    <li className={styles.card} data-exhibit={credential.exhibit ? '' : undefined}>
      {credential.exhibit ? <span className={styles.cardTab}>Exhibit</span> : null}
      <span className={styles.cardNumber}>No. {String(number).padStart(2, '0')}</span>
      <h3 className={styles.cardTitle}>
        {credential.exhibit && credential.slug ? (
          <Link href={`/archive/${credential.slug}`}>{credential.title}</Link>
        ) : (
          credential.title
        )}
      </h3>
      <p className={styles.cardMeta}>
        <span>
          <Completed credential={credential} />
        </span>
        {credential.credentialId ? <span>ID {credential.credentialId}</span> : null}
      </p>
      {credential.verificationUrl ? (
        <a className={styles.cardVerify} href={credential.verificationUrl} rel="noopener noreferrer">
          Verify at source <span aria-hidden="true">↗</span>
          <span className={ui.srOnly}>: {credential.title}</span>
        </a>
      ) : null}
    </li>
  )
}

function Drawer({ credential, number, open }: { credential: PublicCredential | PublicProgram; number: number; open: boolean }) {
  const courses = 'courses' in credential ? credential.courses : []
  const count = courses.length > 0 ? plural(courses.length, 'course') : labelFor(CREDENTIAL_KINDS, credential.kind)
  return (
    <details className={styles.drawer} open={open}>
      <summary className={styles.drawerFront}>
        <span className={styles.handle} aria-hidden="true" />
        <span className={styles.holder}>Drawer {number}</span>
        <span className={styles.drawerTitle}>
          {credential.issuer ? `${credential.issuer.name} · ` : null}
          {credential.title}
        </span>
        <span className={styles.drawerCount}>{count}</span>
      </summary>
      <div className={styles.drawerInside}>
        <ExhibitCard credential={credential} />
        {courses.length > 0 ? (
          <ol className={styles.cards} aria-label={`Courses in ${credential.title}`}>
            {courses.map((course, index) => (
              <IndexCard key={course.id} credential={course} number={index + 1} />
            ))}
          </ol>
        ) : null}
      </div>
    </details>
  )
}

// Wing D (P2-04): a cabinet with one drawer per programme and one per single
// credential. The first drawer is open; <details> opens the rest, without
// JavaScript.
export default async function ArchivePage() {
  const [wings, credentials] = await Promise.all([getWings(), listCredentialsGrouped()])
  // The same order as the Record: in progress first, then the most recently
  // completed; each programme's courses likewise, so the index numbers follow it.
  const drawers: (PublicCredential | PublicProgram)[] = [
    ...programmesByCompletion(credentials.programs),
    ...[...credentials.standalone].sort(byCompletion),
  ]

  return (
    <PageFrame wing="archive" tone="paper">
      <WingHeader wingKey="archive" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>
        <section className={styles.cabinet} aria-label="The cabinet">
          {drawers.map((credential, index) => (
            <Drawer key={credential.id} credential={credential} number={index + 1} open={index === 0} />
          ))}
          {Array.from({ length: RESERVED_DRAWERS }, (_, index) => (
            <div key={index} className={`${styles.drawerFront} ${styles.reserved}`}>
              <span className={styles.handle} aria-hidden="true" />
              <span className={styles.holder}>Drawer {drawers.length + index + 1}</span>
              <span className={styles.reservedText}>Reserved</span>
            </div>
          ))}
        </section>
      </div>
    </PageFrame>
  )
}
