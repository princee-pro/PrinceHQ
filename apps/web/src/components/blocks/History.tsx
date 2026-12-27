import { lifeOf, MARK_WORDS } from '@/content/history'
import type { PublicBlock } from '@/server/public-data'

import styles from './history.module.css'

/**
 * How a project changed (ADR-0046). A table: the steps are its columns, the
 * parts its rows, and a line shows when a part came, changed and went. Every
 * step is told in words below. history.js shows one step at a time; without it
 * all of them are there, one after the other.
 */
export function History({ block }: { block: Extract<PublicBlock, { type: 'history' }> }) {
  const { steps, parts, id } = block
  return (
    <div className={styles.history} data-history="">
      {parts.length > 0 ? (
        <table className={styles.score}>
          <caption>Each line is a part of it. A full dot: it came. A ring: it changed. A cross: it was taken out.</caption>
          <thead>
            <tr>
              <th scope="col">
                <span className={styles.hidden}>Part</span>
              </th>
              {steps.map((step, index) => (
                <th key={step.name} scope="col" data-step={index + 1}>
                  <a href={`#${id}-step-${index + 1}`}>
                    <b>{index + 1}</b>
                    <span>{step.name}</span>
                  </a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parts.map((part) => (
              <tr key={part.name}>
                <th scope="row">{part.name}</th>
                {lifeOf(part, steps.length).map((mark, index) => (
                  <td key={steps[index].name} data-mark={mark} data-step={index + 1} data-end={index === steps.length - 1 || undefined}>
                    <span className={styles.hidden}>{MARK_WORDS[mark]}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <div className={styles.moves} data-history-moves="" hidden>
        <button type="button" data-history-back="">
          Earlier
        </button>
        <label>
          <span className={styles.hidden}>Move from the first version to today</span>
          <input type="range" min={1} max={steps.length} defaultValue={steps.length} step={1} data-history-range="" />
        </label>
        <button type="button" data-history-next="">
          Later
        </button>
      </div>
      <ol className={styles.steps} data-history-steps="">
        {steps.map((step, index) => (
          <li key={step.name} id={`${id}-step-${index + 1}`} data-history-step={index + 1}>
            <h3>
              <span>{index + 1}</span> {step.name}
            </h3>
            <p>{step.was}</p>
            {step.changed ? (
              <p className={styles.why}>
                <b>What changed, and why</b>
                {step.changed}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      <p className={styles.basis}>Read from: {block.basis}</p>
      <p className={styles.hidden} role="status" data-history-says="" />
    </div>
  )
}
