import { useId } from 'react'

import { type ExhibitProps, headings } from '../heading'

import { ledger } from './data'
import styles from './ledger.module.css'

export function PrincehqLedger({ headingLevel }: ExhibitProps = {}) {
  const { Title, Sub } = headings(headingLevel)
  const title = useId()

  return (
    <section className={styles.ledger} aria-labelledby={title}>
      <header className={styles.header}>
        <Title id={title}>{ledger.title}</Title>
        <p>{ledger.decisions}</p>
      </header>
      <ol className={styles.strata} aria-label={ledger.phasesLabel}>
        {ledger.phases.map((phase) => (
          <li className={styles.phase} key={phase.title}>
            <p className={styles.taskRange}>{phase.tasks}</p>
            <Sub>{phase.title}</Sub>
            <p>{phase.description}</p>
          </li>
        ))}
      </ol>
      <div className={styles.workflow}>
        <Sub>{ledger.workflow.title}</Sub>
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
