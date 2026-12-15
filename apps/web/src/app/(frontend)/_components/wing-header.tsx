import type { ReactNode } from 'react'

import { type Crumb, Trail, trailTo } from '@/components/strata/Frame'
import { lastWordItalic } from '@/components/strata/text'
import ui from '@/components/strata/ui.module.css'
import { paragraphs } from '@/content/format'
import { depthLabel, wing, type WingKey } from '@/content/wings'
import type { PublicWings } from '@/server/public-data'

import styles from './wing-header.module.css'

/**
 * The top of a wing or room (Strata II, P2-04): the trail, the depth and the
 * wing's label, the title as the page's one h1, and the owner's intro.
 */
export function WingHeader({
  wingKey,
  wings,
  title,
  kicker,
  heading,
  crumbs,
  children,
}: {
  wingKey: WingKey
  wings: PublicWings
  /** The page's own title, when it is not the wing's name (a record inside the wing). */
  title?: string
  kicker?: string
  /** The h1, when the room is headed by a phrase rather than its name ("Write to the desk"). */
  heading?: ReactNode
  crumbs?: Crumb[]
  children?: ReactNode
}) {
  const definition = wing(wingKey)
  const text = wings[wingKey]
  const label = text.label ?? definition.defaultLabel
  return (
    <header className={`${ui.wrap} ${styles.head}`}>
      <Trail crumbs={crumbs ?? trailTo(wingKey, title)} />
      <p className={ui.kicker}>
        {kicker ?? (definition.depth === null ? label : `${depthLabel(definition.depth)} · ${label}`)}
      </p>
      <h1 className={ui.h1}>{title ?? heading ?? lastWordItalic(definition.name)}</h1>
      {!title && text.intro ? (
        <div className={`${ui.lede} ${styles.intro}`}>
          {paragraphs(text.intro).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ) : null}
      {children ? <div className={styles.extra}>{children}</div> : null}
    </header>
  )
}
