import Link from 'next/link'
import type { ReactNode } from 'react'

import styles from './actions.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'quiet'

/** The arrow used by buttons and arrow links: decorative, the label carries the meaning. */
export function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  )
}

type Common = {
  children: ReactNode
  variant?: ButtonVariant
  /** A 4–8 px pull toward the pointer (DESIGN.md §5.2): primary hero, flagship and contact actions only. */
  magnetic?: boolean
  arrow?: boolean
}

type LinkButton = Common & { href: string; external?: boolean; type?: never }
type SubmitButton = Common & { type: 'submit'; href?: never; external?: never }

/**
 * A button-styled action: an internal or external link, or a form's submit
 * button. The outer element is the hit area and never moves; with
 * `magnetic`, the enhancement layer moves only the face inside it.
 */
export function Button(props: LinkButton | SubmitButton) {
  const { children, variant = 'primary', magnetic = false, arrow = false } = props
  const className = `${styles.button} ${styles[variant]}`
  const face = (
    <span className={styles.face} data-magnetic-target={magnetic ? '' : undefined}>
      <span>{children}</span>
      {arrow ? <Arrow /> : null}
    </span>
  )
  const magneticAttribute = magnetic ? { 'data-magnetic': '' } : {}

  if (props.type === 'submit') {
    return (
      <button type="submit" className={className} {...magneticAttribute}>
        {face}
      </button>
    )
  }
  if (props.external) {
    return (
      <a href={props.href} className={className} rel="noopener" {...magneticAttribute}>
        {face}
      </a>
    )
  }
  return (
    <Link href={props.href} className={className} {...magneticAttribute}>
      {face}
    </Link>
  )
}
