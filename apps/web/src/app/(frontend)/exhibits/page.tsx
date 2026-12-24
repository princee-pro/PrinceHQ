import type { Metadata } from 'next'

import { Band, learningStyles as styles, PageOpening, Row } from '@/components/learning'
import { exhibitsOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { numberInWords } from '@/content/format'
import { listExhibits, type PublicExhibit } from '@/server/public-data'

import { missing } from '../_components/missing'

export const revalidate = 60

export const metadata: Metadata = { title: 'Things to try', description: 'Every exhibit on this site that you can work with your own hands, and what each one teaches.' }

/** Every exhibit a visitor can work, by project (S6-C). */
export default async function ExhibitsPage() {
  const exhibits = await listExhibits()
  if (exhibits.length === 0) missing()
  const groups = [...exhibits.reduce((map, exhibit) => map.set(exhibit.project.slug, [...(map.get(exhibit.project.slug) ?? []), exhibit]), new Map<string, PublicExhibit[]>()).values()]
  const count = numberInWords(exhibits.length)
  return (
    <>
      <PageOpening
        trail={[]}
        title="Things to try"
        lede={`${count.charAt(0).toUpperCase()}${count.slice(1)} exhibits you can work yourself. Each one takes about a minute and teaches one thing. Nothing you do in them is recorded.`}
        art={exhibitsOpening()}
      />
      <SectionTabs label="On this page" here={{ title: 'Things to try', href: '#main' }} tabs={groups.map(([first]) => ({ label: first.project.title, href: `#${first.project.slug}` }))} />
      {groups.map((group, index) => (
        <Band key={group[0].project.slug} id={group[0].project.slug} title={group[0].project.title} surface="paper" tone={index % 2 === 1 ? 'linen' : undefined}>
          <ul className={styles.rows}>
            {group.map((exhibit) => (
              <Row key={exhibit.key} title={exhibit.title} href={exhibit.href}>
                <p>{exhibit.lesson}</p>
              </Row>
            ))}
          </ul>
        </Band>
      ))}
    </>
  )
}
