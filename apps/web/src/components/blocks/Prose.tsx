import { RichText } from '@payloadcms/richtext-lexical/react'

import type { RichTextData } from '@/server/public-data'

import styles from './prose.module.css'

type RichTextProps = Parameters<typeof RichText>[0]

/** Sanitised rich text (the public-data module has already removed embedded records). */
export function Prose({ data, dropCap = false }: { data: RichTextData; dropCap?: boolean }) {
  return (
    <div className={dropCap ? `${styles.prose} ${styles.dropCap}` : styles.prose}>
      <RichText data={data as RichTextProps['data']} />
    </div>
  )
}
