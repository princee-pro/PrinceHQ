import Link from 'next/link'

import { ExhibitBlocks, tocEntries } from '@/components/blocks/ExhibitBlocks'
import { JourneyMap } from '@/components/journey/JourneyMap'
import { Band, Facts, learningStyles, PageOpening } from '@/components/learning'
import { aboutOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { labelFor, LANGUAGE_LEVELS } from '@/content/options'
import { getAbout, getJourney, getProfile, getWings } from '@/server/public-data'

import styles from './page.module.css'
import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/about', { title: 'About' })

/** Who I am and how I got here (S4-B): the portrait, the story, the journey, and a few small facts. */
export default async function AboutPage() {
  const [wings, about, profile, journey] = await Promise.all([getWings(), getAbout(), getProfile(), getJourney()])
  const location = about?.location ?? profile?.location ?? null
  const portrait = about?.portrait ?? null
  const widest = portrait?.sources[portrait.sources.length - 1]
  const facts = [
    ...(profile?.title ? [{ label: 'Work', value: profile.title }] : []),
    ...(location ? [{ label: 'Lives in', value: location }] : []),
    ...(about?.languages.length
      ? [{ label: 'Speaks', value: about.languages.map((entry) => `${entry.language} (${labelFor(LANGUAGE_LEVELS, entry.level).toLowerCase()})`).join(', ') }]
      : []),
    ...(about?.interests.length ? [{ label: 'Also likes', value: about.interests.join(', ').toLowerCase() }] : []),
  ]

  return (
    <>
      <PageOpening trail={[]} title="About" lede={wings.about.intro} art={wings.about.drawing ? aboutOpening() : null}>
        {facts.length > 0 ? <Facts facts={facts} /> : null}
      </PageOpening>

      <SectionTabs
        label="On this page"
        here={{ title: 'About', href: '#main' }}
        tabs={[
          ...(about && about.blocks.length > 0 ? tocEntries(about.blocks).map((entry) => ({ label: entry.label, href: `#${entry.id}` })) : []),
          ...(journey.bars.length > 0 ? [{ label: 'The journey', href: '#journey-title' }] : []),
          { label: 'Where next', href: '#next-title' },
        ]}
      />

      {about && about.blocks.length > 0 ? (
        <section className={`${learningStyles.band} ${learningStyles.raised}`} data-surface="dark" aria-label="My story">
          <div className={`${learningStyles.wrap} ${portrait && widest ? styles.story : ''}`}>
            <ExhibitBlocks blocks={about.blocks} />
            {portrait && widest ? (
              // A plain <img>: the public media route serves the sizes (S1 section 5).
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.portrait}
                src={widest.url}
                srcSet={portrait.sources.map((source) => `${source.url} ${source.width}w`).join(', ')}
                sizes="(width < 1000px) 100vw, 420px"
                width={portrait.width}
                height={portrait.height}
                alt={portrait.alt}
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>
        </section>
      ) : null}

      {journey.bars.length > 0 ? (
        <Band id="journey-title" title="The journey so far" surface="paper" lede="Several of these ran at the same time. Open any of them to read about it.">
          <JourneyMap journey={journey} />
        </Band>
      ) : null}

      <Band id="next-title" title="Where to go next" surface="paper" tone="linen">
        <ul className={styles.doors}>
          <li>
            <Link href="/projects">Projects</Link>
            <span>What I am building, and what I have only drawn so far.</span>
          </li>
          <li>
            <Link href="/skills">Skills</Link>
            <span>Each one next to what taught it and what uses it.</span>
          </li>
          <li>
            <Link href="/contact">Contact</Link>
            <span>If any of it is useful to you.</span>
          </li>
        </ul>
      </Band>
    </>
  )
}
