import type { Metadata } from 'next'

import { Prose } from '@/components/blocks/Prose'
import plaques from '@/components/blocks/principles.module.css'
import { roman } from '@/content/climate'
import { DECISION_STATUSES, labelFor } from '@/content/options'
import { getWings, listDecisionRecords } from '@/server/public-data'
import ui from '@/components/strata/ui.module.css'

import { PageFrame } from '../_components/frame'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'Colophon' }

export default async function ColophonPage() {
  const [wings, decisions] = await Promise.all([getWings(), listDecisionRecords()])
  return (
    <PageFrame wing="colophon">
      <WingHeader wingKey="colophon" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>

        {wings.team.length > 0 ? (
          <section className={styles.part} aria-labelledby="team-title">
            <h2 id="team-title" className={styles.partTitle}>
              The team
            </h2>
            <dl className={styles.credits}>
              {wings.team.map((member) => (
                <div key={member.member}>
                  <dt>{member.responsibility}</dt>
                  <dd>{member.member}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {wings.governance.length > 0 ? (
          <section className={styles.part} aria-labelledby="governance-title">
            <h2 id="governance-title" className={styles.partTitle}>
              Governance
            </h2>
            <ol className={plaques.principles}>
              {wings.governance.map((rule, index) => (
                <li key={rule} className={plaques.plaque}>
                  <span className={plaques.numeral} aria-hidden="true">
                    {roman(index + 1)}
                  </span>
                  <p className={plaques.statement}>{rule}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section className={styles.part} aria-labelledby="decisions-title">
          <h2 id="decisions-title" className={styles.partTitle}>
            Decision records
          </h2>
          {decisions.length === 0 ? (
            <p className={ui.empty}>No decision record is published yet.</p>
          ) : (
            <ol className={styles.records}>
              {decisions.map((record) => (
                <li key={record.slug} id={record.slug} className={styles.record}>
                  <p className={styles.recordNumber}>ADR-{String(record.number).padStart(4, '0')}</p>
                  <p className={styles.recordStatus}>{labelFor(DECISION_STATUSES, record.decisionStatus)}</p>
                  <h3 className={styles.recordTitle}>{record.title}</h3>
                  {record.summary ? <p className={styles.recordSummary}>{record.summary}</p> : null}
                  {record.body ? (
                    <details className={styles.recordBody}>
                      <summary>Read the record</summary>
                      <Prose data={record.body} />
                    </details>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </PageFrame>
  )
}
