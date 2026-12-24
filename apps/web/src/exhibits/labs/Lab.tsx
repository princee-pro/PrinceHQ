import { type ReactNode, useId } from 'react'

import { type ExhibitProps, headings } from '../heading'
import styles from './labs.module.css'

/** The frame of an exhibit a visitor can work: title, what it teaches, and what it is made of. */
export function Lab({ name, title, intro, basis, headingLevel, children }: ExhibitProps & { name: string; title: string; intro: string; basis: string; children: ReactNode }) {
  const { Title } = headings(headingLevel)
  const id = useId()
  return (
    <section className={styles.lab} data-lab={name} aria-labelledby={id}>
      <header className={styles.head}>
        <Title id={id} className={styles.title}>
          {title}
        </Title>
        <p className={styles.intro}>{intro}</p>
        <p className={styles.basis}>{basis}</p>
      </header>
      {children}
    </section>
  )
}

/** Radio buttons as rows. `name` must be unique on a page. */
export function Choices({ name, legend, options, chosen = 1 }: { name: string; legend: string; options: string[]; chosen?: number }) {
  return (
    <fieldset className={styles.choices}>
      <legend>{legend}</legend>
      {options.map((option, index) => (
        <label key={option} className={styles.choice}>
          <input type="radio" name={name} value={index + 1} defaultChecked={index + 1 === chosen} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  )
}

export const percent = (value: number, digits = 0): string => `${(value * 100).toFixed(digits)}%`
