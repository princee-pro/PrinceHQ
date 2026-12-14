import type { Metadata } from 'next'

import { Prose } from '@/components/blocks/Prose'
import { EmptyState, Section } from '@/components/museum'
import { DECISION_STATUSES, labelFor } from '@/content/options'
import { getWings, listDecisionRecords } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import { WingHeader } from '../_components/wing-header'

export const revalidate = 60

export const metadata: Metadata = { title: 'Colophon' }

export default async function ColophonPage() {
  const [wings, decisions] = await Promise.all([getWings(), listDecisionRecords()])
  return (
    <>
      <WingHeader wingKey="colophon" wings={wings} />

      {wings.team.length > 0 ? (
        <Section id="team-title" title="Team">
          <dl className={pages.catalogue}>
            {wings.team.map((member) => (
              <div key={member.member} className={pages.row}>
                <dt className={pages.rowTitle}>{member.member}</dt>
                <dd className={pages.muted}>{member.responsibility}</dd>
              </div>
            ))}
          </dl>
        </Section>
      ) : null}

      {wings.governance.length > 0 ? (
        <Section id="governance-title" title="Governance">
          <ol className={pages.list}>
            {wings.governance.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </Section>
      ) : null}

      <Section id="decisions-title" title="Decision records">
        {decisions.length === 0 ? (
          <EmptyState>No decision record is published yet.</EmptyState>
        ) : (
          <div className={pages.catalogue}>
            {decisions.map((record) => (
              <article key={record.slug} id={record.slug} className={pages.row}>
                <p className={pages.meta}>
                  ADR-{String(record.number).padStart(4, '0')} · {labelFor(DECISION_STATUSES, record.decisionStatus)}
                </p>
                <h3 className={pages.rowTitle}>{record.title}</h3>
                {record.summary ? <p className={pages.intro}>{record.summary}</p> : null}
                {record.body ? (
                  <details>
                    <summary className={pages.quietLink}>Read the record</summary>
                    <Prose data={record.body} />
                  </details>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </Section>
    </>
  )
}
