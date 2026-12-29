import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'
import { Fragment, type ReactNode } from 'react'

import { mathPieces, toMathml } from '@/content/maths'
import type { RichTextData } from '@/server/public-data'

import styles from './research.module.css'

type RichTextProps = Parameters<typeof RichText>[0]

/** A formula inside a sentence. Unreadable TeX is shown as it was written, never dropped. */
export function InlineMath({ tex }: { tex: string }) {
  const mathml = toMathml(tex)
  return mathml ? <span className={styles.inlineMath} dangerouslySetInnerHTML={{ __html: mathml }} /> : <code>{tex}</code>
}

/** Words with formulas between dollar signs, and numbers in brackets that lead to their reference. */
export function Said({ text, references }: { text: string; references: number }) {
  return mathPieces(text).map((piece, index) => {
    if (piece.math) return <InlineMath key={index} tex={piece.text} />
    return piece.text.split(/(\[\d{1,2}(?:, ?\d{1,2})*\])/).map((part, at) => {
      const numbers = /^\[([\d, ]+)\]$/.exec(part)?.[1].split(',').map(Number)
      if (!numbers || numbers.some((number) => number < 1 || number > references)) return <Fragment key={`${index}-${at}`}>{part}</Fragment>
      return (
        <span key={`${index}-${at}`} className={styles.cited}>
          [
          {numbers.map((number, place) => (
            <Fragment key={number}>
              {place > 0 ? ', ' : ''}
              <a href={`#reference-${number}`} aria-label={`Reference ${number}`}>
                {number}
              </a>
            </Fragment>
          ))}
          ]
        </span>
      )
    })
  })
}

const [BOLD, ITALIC, CODE] = [1, 2, 16]

/** The text of a publication: rich text, with formulas and references inside it. */
export function ResearchProse({ data, references }: { data: RichTextData; references: number }) {
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    text: ({ node }) => {
      const format = Number(node.format)
      if (format & CODE) return <code>{node.text}</code>
      let words: ReactNode = <Said text={node.text} references={references} />
      if (format & BOLD) words = <strong>{words}</strong>
      if (format & ITALIC) words = <em>{words}</em>
      return words
    },
    heading: ({ node, nodesToJSX }) => <h3>{nodesToJSX({ nodes: node.children })}</h3>,
  })
  return (
    <div className={styles.prose}>
      <RichText data={data as RichTextProps['data']} converters={converters} />
    </div>
  )
}
