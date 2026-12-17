import type { ReactNode } from 'react'

import styles from './structure.module.css'

export type Surface = 'dark' | 'paper'

/**
 * A full-width band of the page on one surface (DESIGN.md §3): dark canvas
 * or warm paper. `raised` lifts a dark band one tone. The content sits in
 * the 1280 px container unless `bleed` is set.
 */
export function Section({
  children,
  surface = 'dark',
  raised = false,
  ruled = false,
  bleed = false,
  labelledBy,
  id,
  className,
  reveal = true,
}: {
  children: ReactNode
  surface?: Surface
  raised?: boolean
  ruled?: boolean
  bleed?: boolean
  labelledBy?: string
  id?: string
  className?: string
  reveal?: boolean
}) {
  const classes = [styles.section, raised ? styles.raised : '', ruled ? styles.ruled : '', className ?? '']
    .filter(Boolean)
    .join(' ')
  return (
    <section id={id} className={classes} data-surface={surface} aria-labelledby={labelledBy}>
      {bleed ? (
        children
      ) : (
        <div className={styles.container} data-reveal={reveal ? '' : undefined}>
          {children}
        </div>
      )}
    </section>
  )
}

/** The page container (1280 px and the gutters), for bands that lay out their own background. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `${styles.container} ${className}` : styles.container}>{children}</div>
}

/**
 * A section's heading: an eyebrow, the h2 (with at most one italic accent
 * phrase), and a lede on the right on wide screens.
 */
export function SectionHead({
  id,
  eyebrow,
  title,
  accent,
  lede,
}: {
  id: string
  eyebrow?: string
  title: string
  /** One phrase set in Newsreader italic after the title (DESIGN.md §2.5). */
  accent?: string
  lede?: ReactNode
}) {
  return (
    <header className={styles.head}>
      <div>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <h2 id={id} className={styles.title}>
          {title}
          {accent ? (
            <>
              {' '}
              <span className={styles.accent}>{accent}</span>
            </>
          ) : null}
        </h2>
      </div>
      {lede ? <div className={styles.lede}>{lede}</div> : null}
    </header>
  )
}

/** Asymmetric columns (7/5, 5/7, 8/4, 4/8) that stack below 960 px. */
export function Split({
  children,
  ratio = '7/5',
  className,
}: {
  children: ReactNode
  ratio?: '7/5' | '5/7' | '8/4' | '4/8'
  className?: string
}) {
  const ratioClass = { '7/5': styles.s75, '5/7': styles.s57, '8/4': styles.s84, '4/8': styles.s48 }[ratio]
  return <div className={[styles.split, ratioClass, className ?? ''].filter(Boolean).join(' ')}>{children}</div>
}

/** A reading column: 68ch, or 52ch when `narrow`. */
export function Measure({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return <div className={narrow ? styles.narrow : styles.measure}>{children}</div>
}

/** Text for assistive technology only. */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className={styles.srOnly}>{children}</span>
}
