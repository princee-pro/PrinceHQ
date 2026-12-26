import Link from 'next/link'

import { Prose } from '@/components/blocks/Prose'
import { Band, Folded, learningStyles, PageOpening, Paragraphs } from '@/components/learning'
import { colophonOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { DECISION_STATUSES, labelFor } from '@/content/options'
import { getProjectBySlug, getWings, listDecisionRecords, listRooms } from '@/server/public-data'

import styles from './colophon.module.css'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/colophon', { title: 'How this site works', description: 'Who builds PrinceHQ, the rules it is built by, and the decisions behind it.' })

/** How the site is made (S7-D): who does what, the rules, and the decisions, newest first. The system itself has its own room. */
export default async function ColophonPage() {
  const [wings, decisions, project, rooms] = await Promise.all([getWings(), listDecisionRecords(), getProjectBySlug('princehq'), listRooms('princehq')])
  const [first, ...rest] = (wings.colophon.intro ?? 'The people and the agents who build this site, the rules they follow, and the decisions behind it.').split(/\n\s*\n/)
  const latest = [...decisions].sort((a, b) => b.number - a.number)
  const repository = project?.links.find((link) => link.kind === 'repository' && new URL(link.url).hostname === 'github.com')?.url ?? null
  const tabs = [
    ...(wings.team.length > 0 ? [{ label: 'Who does what', href: '#team-title' }] : []),
    ...(wings.governance.length > 0 ? [{ label: 'The rules', href: '#rules-title' }] : []),
    ...(latest.length > 0 ? [{ label: 'The decisions', href: '#decisions-title' }] : []),
    ...(project ? [{ label: 'The system', href: '#system-title' }] : []),
  ]
  return (
    <>
      <PageOpening trail={[]} title="How this site works" lede={first} art={wings.colophon.drawing ? colophonOpening(latest.length) : null}>
        {rest.length > 0 ? (
          <div className={styles.more}>
            <Paragraphs text={rest.join('\n\n')} />
          </div>
        ) : null}
      </PageOpening>
      <SectionTabs label="On this page" here={{ title: 'How this site works', href: '#main' }} tabs={tabs} />

      {wings.team.length > 0 ? (
        <Band id="team-title" title="Who does what" tone="raised">
          <dl className={styles.team}>
            {wings.team.map((member) => (
              <div key={member.member}>
                <dt>{member.member}</dt>
                <dd>{member.responsibility}</dd>
              </div>
            ))}
          </dl>
        </Band>
      ) : null}

      {wings.governance.length > 0 ? (
        <Band id="rules-title" title="The rules" surface="paper" lede="Each of them is checked by a test, by a person, or by both.">
          <ul className={styles.rules}>
            {wings.governance.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </Band>
      ) : null}

      {latest.length > 0 ? (
        <Band id="decisions-title" title="The decisions" surface="paper" tone="linen" lede="A decision that would be hard to change later is written down: what was chosen, why, and what it costs.">
          <Folded
            className={learningStyles.rows}
            items={latest.map((record) => (
              <li key={record.slug} id={record.slug} className={styles.decision}>
                <div>
                  <h3 className={learningStyles.rowTitle}>{record.title}</h3>
                  <p className={learningStyles.rowMeta}>
                    Decision {record.number}. {labelFor(DECISION_STATUSES, record.decisionStatus)}
                  </p>
                </div>
                <div className={learningStyles.rowBody}>
                  {record.summary ? <p>{record.summary}</p> : null}
                  {record.body ? (
                    <details className={styles.record}>
                      <summary>
                        Read the record<span className={styles.hidden}>: {record.title}</span>
                      </summary>
                      <Prose data={record.body} />
                    </details>
                  ) : null}
                </div>
              </li>
            ))}
          />
          {repository ? (
            <p className={learningStyles.after}>
              <a href={`${repository.replace(/\/$/, '')}/tree/main/docs/decisions`}>Every decision in full, in the public repository</a>
            </p>
          ) : null}
        </Band>
      ) : null}

      {project ? (
        <Band id="system-title" title="The system itself" lede={project.summary}>
          <ul className={learningStyles.skillLinks}>
            {[{ href: '/projects/princehq', title: project.title }, ...rooms.map((room) => ({ href: `/projects/princehq/${room.slug}`, title: room.title }))].map((page) => (
              <li key={page.href}>
                <Link href={page.href}>{page.title}</Link>
              </li>
            ))}
          </ul>
        </Band>
      ) : null}
    </>
  )
}
