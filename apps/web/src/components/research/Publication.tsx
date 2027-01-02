import type { ReactNode } from 'react'

import { Figure } from '@/components/blocks/Figure'
import { InterfaceStudy } from '@/components/blocks/InterfaceStudy'
import { kit } from '@/components/kit'
import { ChartFigure } from '@/figures/ChartFigure'
import { toMathml } from '@/content/maths'
import type { PublicBlock, PublicPublication, PublicReference } from '@/server/public-data'

import { ResearchProse, Said } from './ResearchProse'
import styles from './research.module.css'

export { styles as researchStyles }

export type Part = { id: string; label: string }
type Numbered = { block: PublicBlock; figure: number | null; table: number | null }

/** The sections of the text: every part with a title begins one. */
export const sectionsOf = (blocks: PublicBlock[]): Part[] => blocks.flatMap((block) => (block.heading ? [{ id: block.id, label: block.heading }] : []))

/** Figures and tables in the order they stand, so that a new one renumbers the rest. */
function numbered(blocks: PublicBlock[]): Numbered[] {
  let [figures, tables] = [0, 0]
  return blocks.map((block) => {
    const isFigure = block.type === 'chart' || block.type === 'figure' || block.type === 'interfaceStudy'
    return { block, figure: isFigure ? (figures += 1) : null, table: block.type === 'table' ? (tables += 1) : null }
  })
}

function Equation({ tex, words, references }: { tex: string; words: string; references: number }) {
  const mathml = toMathml(tex, true)
  return (
    <figure className={styles.equation}>
      {mathml ? (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a wide formula scrolls in its frame on a phone, so the keyboard has to reach it
        <div className={styles.formula} role="group" aria-label="Formula" tabIndex={0} dangerouslySetInnerHTML={{ __html: mathml }} />
      ) : (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- as above
        <pre role="group" aria-label="Formula" tabIndex={0}>
          {tex}
        </pre>
      )}
      <figcaption>
        <Said text={words} references={references} />
      </figcaption>
    </figure>
  )
}

/** A table of sentences becomes rows with their labels on a phone. A table of numbers keeps its columns, and scrolls in its own frame. */
const inWords = (rows: string[][]) => rows.some((row) => row.slice(1).some((cell) => cell.length > 40))

function render({ block, figure, table }: Numbered, references: number): ReactNode {
  switch (block.type) {
    case 'prose':
      return block.body ? <ResearchProse data={block.body} references={references} /> : null
    case 'equation':
      return <Equation tex={block.tex} words={block.words} references={references} />
    case 'chart':
      return (
        <div className={styles.wide}>
          <ChartFigure chart={block.chart} number={figure ?? undefined} />
        </div>
      )
    case 'table':
      return (
        <figure className={`${styles.wide} ${styles.table}`}>
          <figcaption>
            <b>Table {table}.</b> {block.caption}
          </figcaption>
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it scrolls on a phone, so the keyboard has to reach it */}
          <div className={kit.scroll} role="region" aria-label={`Table ${table}`} tabIndex={0}>
            <table className={kit.table} data-keep={inWords(block.table.rows) ? undefined : ''}>
              <thead>
                <tr>
                  {block.table.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.table.rows.map((row) => (
                  <tr key={row.join('|')}>
                    {row.map((cell, index) =>
                      index === 0 ? (
                        <th key={index} scope="row">
                          <Said text={cell} references={references} />
                        </th>
                      ) : (
                        <td key={index} data-column={block.table.columns[index]}>
                          <Said text={cell} references={references} />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.note ? <p className={kit.label}>{block.note}</p> : null}
        </figure>
      )
    case 'code':
      return (
        <figure className={styles.code}>
          {block.caption || block.language ? (
            <figcaption>
              {block.caption}
              {block.language ? <span>{block.language}</span> : null}
            </figcaption>
          ) : null}
          {/* A long line scrolls inside its own frame, so the keyboard has to reach it. */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <pre tabIndex={0} role="region" aria-label="Code">
            <code>{block.code}</code>
          </pre>
        </figure>
      )
    case 'callout':
      return (
        <aside className={styles.callout}>
          {block.title ? <p className={kit.h4}>{block.title}</p> : null}
          <p>
            <Said text={block.text} references={references} />
          </p>
        </aside>
      )
    case 'figure':
      return (
        <div className={styles.wide}>
          <Figure block={block} />
        </div>
      )
    case 'interfaceStudy':
      return (
        <div className={styles.wide}>
          <InterfaceStudy block={{ ...block, heading: block.heading ?? 'inside' }} number={figure ?? undefined} />
        </div>
      )
    default:
      return null
  }
}

/** The text of a publication, part by part, under numbered section titles. */
export function PublicationBody({ publication }: { publication: PublicPublication }) {
  const count = publication.references.length
  let section = 0
  return numbered(publication.blocks).map((item) => (
    <div key={item.block.id} className={styles.part}>
      {item.block.heading ? (
        <h2 className={kit.h2} id={item.block.id}>
          <span className={styles.number}>{(section += 1)}</span> {item.block.heading}
        </h2>
      ) : null}
      {render(item, count)}
    </div>
  ))
}

export function References({ references }: { references: PublicReference[] }) {
  return (
    <ol className={styles.references}>
      {references.map((item) => (
        <li key={item.number} id={`reference-${item.number}`}>
          {item.authors}
          {item.year ? ` (${item.year})` : ''}. {item.url ? <a href={item.url} rel="noopener noreferrer">{item.title}</a> : item.title}.{item.where ? ` ${item.where}.` : ''}
        </li>
      ))}
    </ol>
  )
}
