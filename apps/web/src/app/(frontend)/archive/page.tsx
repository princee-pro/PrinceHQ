import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState, Section, VerifyLink } from '@/components/museum'
import { formatDay, machineDate } from '@/content/format'
import { CREDENTIAL_STATUSES, labelFor } from '@/content/options'
import { getWings, listCredentialsGrouped, type PublicCredential } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import layout from '../layout.module.css'
import { WingHeader } from '../_components/wing-header'

export const revalidate = 60

export const metadata: Metadata = { title: 'Credentials' }

function CredentialRow({ credential, headingLevel }: { credential: PublicCredential; headingLevel: 3 | 4 }) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4'
  const meta = [
    credential.issuer?.name,
    credential.status !== 'completed' ? labelFor(CREDENTIAL_STATUSES, credential.status) : null,
    credential.credentialId ? `ID ${credential.credentialId}` : null,
  ].filter(Boolean)
  return (
    <div className={pages.row}>
      <div className={pages.rowHead}>
        <Heading className={pages.rowTitle}>
          {credential.exhibit && credential.slug ? (
            <Link href={`/archive/${credential.slug}`}>{credential.title}</Link>
          ) : (
            credential.title
          )}
        </Heading>
        {credential.verificationUrl ? <VerifyLink href={credential.verificationUrl} subject={credential.title} /> : null}
      </div>
      <p className={pages.meta}>
        {meta.join(' · ')}
        {credential.completedOn ? (
          <>
            {meta.length > 0 ? ' · ' : null}
            Completed <time dateTime={machineDate(credential.completedOn)}>{formatDay(credential.completedOn)}</time>
          </>
        ) : null}
      </p>
    </div>
  )
}

export default async function ArchivePage() {
  const [wings, credentials] = await Promise.all([getWings(), listCredentialsGrouped()])
  const empty = credentials.programs.length === 0 && credentials.standalone.length === 0

  return (
    <div className={layout.main}>
      <WingHeader wingKey="archive" wings={wings} />
      {empty ? <EmptyState>No credential is on display yet.</EmptyState> : null}

      {credentials.programs.length > 0 ? (
        <Section id="programmes-title" title="Programmes">
          <div className={pages.catalogue}>
            {credentials.programs.map((program) => (
              <div key={program.id}>
                <CredentialRow credential={program} headingLevel={3} />
                {program.courses.length > 0 ? (
                  <div className={pages.nested} aria-label={`Courses in ${program.title}`}>
                    {program.courses.map((course) => (
                      <CredentialRow key={course.id} credential={course} headingLevel={4} />
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {credentials.standalone.length > 0 ? (
        <Section id="single-title" title="Single credentials">
          <div className={pages.catalogue}>
            {credentials.standalone.map((credential) => (
              <CredentialRow key={credential.id} credential={credential} headingLevel={3} />
            ))}
          </div>
        </Section>
      ) : null}
    </div>
  )
}
