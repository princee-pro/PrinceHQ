import { labelFor, PART_STATES } from '@/content/options'
import type { PublicBlock } from '@/server/public-data'

import styles from './rooms.module.css'

type Of<T extends PublicBlock['type']> = Extract<PublicBlock, { type: T }>

/** How far a part has got, in a word. */
export function PartState({ state }: { state: string }) {
  return (
    <span className={styles.state} data-state={state}>
      {labelFor(PART_STATES, state) || state}
    </span>
  )
}

/** A stack read from the top down: what each layer does, then the engineer's version on request. */
export function Layers({ block }: { block: Of<'layers'> }) {
  return (
    <ol className={styles.list}>
      {block.items.map((layer) => (
        <li key={layer.name} className={`${styles.row} ${styles.layer}`}>
          <div className={styles.layerHead}>
            <h3 className={styles.layerName}>{layer.name}</h3>
            {layer.state ? <PartState state={layer.state} /> : null}
          </div>
          <p className={styles.plain}>{layer.plain}</p>
          {layer.refuses ? (
            <p className={styles.refuses}>
              <b>It will not:</b> {layer.refuses}
            </p>
          ) : null}
          {layer.technical ? (
            <details className={styles.more}>
              <summary>For engineers</summary>
              <p>{layer.technical}</p>
            </details>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

/** Decisions as questions with an answer; the reasons, the alternatives and the price open below. */
export function Decisions({ block }: { block: Of<'decisions'> }) {
  return (
    <ul className={styles.list}>
      {block.items.map((item, index) => (
        <li key={item.question} className={styles.row}>
          <details className={styles.decision} open={index === 0}>
            <summary>
              <span className={styles.question}>{item.question}</span>
              <span className={styles.choice}>{item.choice}</span>
            </summary>
            <dl className={styles.reasons}>
              <div>
                <dt>Why</dt>
                <dd>{item.why}</dd>
              </div>
              {item.price ? (
                <div>
                  <dt>What it costs</dt>
                  <dd>{item.price}</dd>
                </div>
              ) : null}
              {item.others.length > 0 ? (
                <div>
                  <dt>What else was possible</dt>
                  <dd>
                    <ul className={styles.others}>
                      {item.others.map((other) => (
                        <li key={other}>{other}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          </details>
        </li>
      ))}
    </ul>
  )
}

/** A table that becomes a list of rows in a narrow column. Two columns fit everywhere and stay a table. */
export function DataTable({ block }: { block: Of<'table'> }) {
  const { columns, rows } = block.table
  return (
    <figure className={styles.tableFigure}>
      <table className={styles.table} data-keep={columns.length <= 2 ? '' : undefined}>
        <caption>{block.caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={index} data-column={columns[index]}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {block.note ? <figcaption className={styles.note}>{block.note}</figcaption> : null}
    </figure>
  )
}

/** What works, what is on its way and what is ruled out, in that order. */
export function Standings({ block }: { block: Of<'standings'> }) {
  const groups = PART_STATES.map((state) => ({ ...state, items: block.items.filter((item) => item.state === state.value) })).filter((group) => group.items.length > 0)
  return (
    <div className={styles.standings}>
      {groups.map((group) => (
        <section key={group.value} className={styles.group}>
          <h3>
            <PartState state={group.value} />
          </h3>
          <ul className={styles.list}>
            {group.items.map((item) => (
              <li key={item.part} className={`${styles.row} ${styles.part}`}>
                <b>{item.part}</b>
                {item.note ? <span>{item.note}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Where the owner changed his mind: what he thought, what happened, what he does now. */
export function Turns({ block }: { block: Of<'turns'> }) {
  return (
    <ol className={styles.list}>
      {block.items.map((item) => (
        <li key={item.before} className={`${styles.row} ${styles.turn}`}>
          {[
            { label: 'I thought', words: item.before },
            { label: 'Then', words: item.happened },
            { label: 'Now', words: item.after },
          ].map((part) => (
            <div key={part.label}>
              <b>{part.label}</b>
              <p>{part.words}</p>
            </div>
          ))}
        </li>
      ))}
    </ol>
  )
}

/** Questions an engineer would ask, with the short answer on request. */
export function Questions({ block }: { block: Of<'questions'> }) {
  return (
    <ul className={styles.list}>
      {block.items.map((item) => (
        <li key={item.question} className={styles.row}>
          <details className={styles.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        </li>
      ))}
    </ul>
  )
}
