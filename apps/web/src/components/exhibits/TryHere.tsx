import Link from 'next/link'
import { createElement } from 'react'

import { resolveExhibit } from '@/server/exhibit-registry'
import type { PublicExhibit } from '@/server/public-data'

import styles from './try-here.module.css'

/** One exhibit of a question, working on the page that lists them (S20-E), with the way to where it belongs. */
export function TryHere({ exhibit }: { exhibit: PublicExhibit }) {
  const Exhibit = resolveExhibit(exhibit.key)
  if (!Exhibit) return null
  return (
    <div className={styles.here}>
      <div className={styles.stage}>{createElement(Exhibit, { headingLevel: 3 })}</div>
      <p className={styles.belongs}>
        From <Link href={exhibit.href}>{exhibit.project.title}</Link>, where it stands beside what it explains.
      </p>
    </div>
  )
}
