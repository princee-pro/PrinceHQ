import type { ReactNode } from 'react'

import { DepthRuler, ExhibitHeader } from '@/components/museum'
import { paragraphs } from '@/content/format'
import { wing, type WingKey } from '@/content/wings'
import type { PublicWings } from '@/server/public-data'

import styles from './pages.module.css'

/** The top of a wing page: depth ruler, specimen label, title and the owner's intro. */
export function WingHeader({ wingKey, wings, children }: { wingKey: WingKey; wings: PublicWings; children?: ReactNode }) {
  const definition = wing(wingKey)
  const text = wings[wingKey]
  return (
    <>
      <DepthRuler trail={[{ label: definition.name }]} />
      <ExhibitHeader label={text.label ?? definition.defaultLabel} title={definition.name}>
        {paragraphs(text.intro).map((paragraph) => (
          <p key={paragraph} className={styles.intro}>
            {paragraph}
          </p>
        ))}
        {children}
      </ExhibitHeader>
    </>
  )
}
