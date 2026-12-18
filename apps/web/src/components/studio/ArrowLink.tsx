import Link from 'next/link'
import type { ReactNode } from 'react'

import styles from './actions.module.css'
import { Arrow } from './Button'

/** A text link with a trailing arrow: underline sweep and 3 px nudge on hover and focus. */
export function ArrowLink({
  href,
  children,
  external = false,
  className,
  ...rest
}: {
  href: string
  children: ReactNode
  external?: boolean
  className?: string
  'aria-label'?: string
  'aria-current'?: 'page' | 'true'
}) {
  const classes = className ? `${styles.arrowLink} ${className}` : styles.arrowLink
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <Arrow />
    </>
  )
  return external ? (
    <a href={href} className={classes} rel="noopener" {...rest}>
      {content}
    </a>
  ) : (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  )
}
