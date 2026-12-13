import { useId } from 'react'

import { ledger } from './data'
import styles from './ledger.module.css'

export function PrincehqLedger() {
  const title = useId()

  return (
    <section className={styles.ledger} aria-labelledby={title}>
      <header className={styles.header}>
        <h2 id={title}>{ledger.title}</h2>
        <p>{ledger.decisions}</p>
      </header>
      <ol className={styles.strata} aria-label={ledger.phasesLabel}>
        {ledger.phases.map((phase) => (
          <li className={styles.phase} key={phase.title}>
            <p className={styles.taskRange}>{phase.tasks}</p>
            <h3>{phase.title}</h3>
            <p>{phase.description}</p>
          </li>
        ))}
      </ol>
      <div className={styles.workflow}>
        <h3>{ledger.workflow.title}</h3>
        <ol className={styles.process}>
          {ledger.workflow.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p>{ledger.workflow.team}</p>
        <p className={styles.mergeRule}>{ledger.workflow.rule}</p>
      </div>
      <dl className={styles.controls}>
        {ledger.controls.map((control) => (
          <div className={styles.control} key={control.title}>
            <dt>{control.title}</dt>
            <dd>{control.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
