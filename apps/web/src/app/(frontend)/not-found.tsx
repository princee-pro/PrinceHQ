import type { Metadata } from 'next'
import Link from 'next/link'

import { EmptyState } from '@/components/studio'

import { Frame } from './_components/frame'
import styles from './not-found.module.css'

export const metadata: Metadata = { title: 'Not found' }

/**
 * Every "not found" on the public site, in the Studio frame. The same page
 * answers for a record that does not exist and one that is not public.
 */
export default function NotFound() {
  return (
    <Frame section={null} path={null}>
      <div className={styles.page}>
        <h1 className={styles.title}>Not found</h1>
        <EmptyState
          title="There is no public page at this address."
          action={<Link href="/">Go to the homepage</Link>}
        >
          <p>
            The search may find what you were looking for: <a href="/ask">search everything</a>.
          </p>
        </EmptyState>
      </div>
    </Frame>
  )
}
