import Link from 'next/link'

import list from '@/components/exhibits/try-here.module.css'
import { TryHere } from '@/components/exhibits/TryHere'
import { Band, PageOpening } from '@/components/learning'
import { exhibitsOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { EXHIBIT_THEMES } from '@/content/exhibit-cards'
import { numberInWords } from '@/content/format'
import { listExhibits } from '@/server/public-data'

import { missing } from '../_components/missing'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/exhibits', { title: 'Things to try', description: 'Every exhibit on this site that you can work with your own hands, and what each one teaches.' })

/** Every exhibit a visitor can work (S6-C), by the question it helps to answer. */
export default async function ExhibitsPage() {
  const exhibits = await listExhibits()
  if (exhibits.length === 0) missing()
  const groups = EXHIBIT_THEMES.map((theme) => ({ ...theme, exhibits: exhibits.filter((exhibit) => exhibit.theme === theme.key) })).filter((theme) => theme.exhibits.length > 0)
  const count = numberInWords(exhibits.length)
  return (
    <>
      <PageOpening
        trail={[]}
        title="Things to try"
        lede={`${count.charAt(0).toUpperCase()}${count.slice(1)} exhibits you can work yourself. Each one takes about a minute and teaches one thing. Nothing you do in them is recorded.`}
        art={exhibitsOpening()}
      />
      <SectionTabs label="On this page" here={{ title: 'Things to try', href: '#main' }} tabs={groups.map((group) => ({ label: group.short, href: `#${group.key}` }))} />
      {groups.map((group, index) => (
        <Band key={group.key} id={group.key} title={group.title} surface="paper" tone={index % 2 === 1 ? 'linen' : undefined}>
          <TryHere exhibit={group.exhibits[0]} />
          {group.exhibits.length > 1 ? (
            <ul className={list.more} aria-label="More like it">
              {group.exhibits.slice(1).map((exhibit) => (
                <li key={exhibit.key}>
                  <Link href={exhibit.href}>{exhibit.title}</Link>
                  <p>{exhibit.lesson}</p>
                  <span>In {exhibit.project.title}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </Band>
      ))}
    </>
  )
}
