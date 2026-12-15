import { useId } from 'react'

import { type ExhibitProps, headings } from '../heading'

import { pipeline, stages } from './data'
import styles from './pipeline.module.css'

export function FxilPipeline({ headingLevel }: ExhibitProps = {}) {
  const { Title, Sub } = headings(headingLevel)
  const id = useId()
  const title = `${id}-title`
  const evaluation = `${id}-evaluation`

  return (
    <section className={styles.exhibit} aria-labelledby={title}>
      <header className={styles.header}>
        <Title id={title}>{pipeline.title}</Title>
        <p className={styles.introduction}>{pipeline.introduction}</p>
        <p className={styles.projectStatus}>{pipeline.status}</p>
      </header>
      <div className={styles.layout}>
        <ol className={styles.column} aria-label={pipeline.stagesLabel}>
          {stages.map((stage) => (
            <li className={styles.layer} key={stage.code}>
              <details className={styles.stage}>
                <summary>
                  <span className={styles.stageCode}>{stage.code}</span>{' '}
                  <span>{stage.title}</span>{' '}
                  <span className={styles.status} data-status={stage.status}>{stage.status}</span>
                </summary>
                <p className={styles.description}>{stage.description}</p>
              </details>
            </li>
          ))}
        </ol>
        <aside className={styles.discipline} aria-labelledby={evaluation}>
          <Sub id={evaluation}>{pipeline.evaluation.title}</Sub>
          <dl>
            {pipeline.evaluation.rules.map((rule) => (
              <div className={styles.rule} key={rule.title}>
                <dt>{rule.title}</dt>
                <dd>{rule.detail}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  )
}
