import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'

import { headingIds } from '@/content/article'
import type { RichTextData } from '@/server/public-data'

import styles from './prose.module.css'

type RichTextProps = Parameters<typeof RichText>[0]

/**
 * Sanitised rich text (the public-data module has already removed embedded
 * records). `linked` gives its headings an address each: for a page with one
 * long text, not for several texts that may use the same headings.
 */
export function Prose({ data, dropCap = false, linked = false }: { data: RichTextData; dropCap?: boolean; linked?: boolean }) {
  const ids = linked ? headingIds(data) : null
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const Tag = node.tag
      return <Tag id={ids?.get(node)?.id}>{nodesToJSX({ nodes: node.children })}</Tag>
    },
  })
  return (
    <div className={dropCap ? `${styles.prose} ${styles.dropCap}` : styles.prose}>
      <RichText data={data as RichTextProps['data']} converters={converters} />
    </div>
  )
}
