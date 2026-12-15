import type { Metadata } from 'next'

import ui from '@/components/strata/ui.module.css'
import { Vitrine } from '@/components/strata/Vitrine'
import { getWings, listFlagships } from '@/server/public-data'

import { PageFrame } from '../_components/frame'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'Flagship galleries' }

// Wing A: the flagship vaults at full size, in the owner's order.
export default async function WorkPage() {
  const [wings, flagships] = await Promise.all([getWings(), listFlagships()])

  return (
    <PageFrame wing="work">
      <WingHeader wingKey="work" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>
        {flagships.length === 0 ? (
          <p className={ui.empty}>In preparation</p>
        ) : (
          <div className={styles.vitrines}>
            {flagships.map((flagship) => (
              <Vitrine
                key={flagship.slug}
                slug={flagship.slug}
                title={flagship.title}
                summary={flagship.summary}
                status={flagship.status}
                climate={flagship.climate}
                catalogue={flagship.catalogue}
                medium={flagship.stack.map((skill) => skill.name)}
                headingLevel="h2"
                size="full"
              />
            ))}
          </div>
        )}
      </div>
    </PageFrame>
  )
}
