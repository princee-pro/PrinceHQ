import type { Metadata } from 'next'

import { ExhibitBlocks } from '@/components/blocks/ExhibitBlocks'
import { Plate } from '@/components/museum'
import { initials } from '@/content/format'
import { DISCIPLINES, labelFor, LANGUAGE_LEVELS } from '@/content/options'
import { getAbout, getProfile, getSiteSettings, getWings, listSkills } from '@/server/public-data'
import ui from '@/components/strata/ui.module.css'

import { PageFrame } from '../_components/frame'
import { WingHeader } from '../_components/wing-header'
import styles from './page.module.css'

export const revalidate = 60

export const metadata: Metadata = { title: 'The Maker' }

export default async function AboutPage() {
  const [wings, about, profile, settings, skills] = await Promise.all([
    getWings(),
    getAbout(),
    getProfile(),
    getSiteSettings(),
    listSkills(),
  ])
  const name = settings?.ownerName ?? profile?.name ?? 'The maker'
  const location = about?.location ?? profile?.location ?? null
  // P2-03 section 3: published public skills by discipline, then the tools apart.
  const skillGroups = DISCIPLINES.map((discipline) => ({
    label: discipline.label,
    names: skills.filter((skill) => skill.kind === 'skill' && skill.discipline === discipline.value).map((skill) => skill.name),
  })).filter((group) => group.names.length > 0)
  const tools = skills.filter((skill) => skill.kind === 'tool').map((skill) => skill.name)

  return (
    <PageFrame wing="about">
      <WingHeader wingKey="about" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>
        <div className={styles.layout}>
          {/* The portrait is a Media upload. Public pages show the monogram plate
              until the public media route exists (P1-05); the portrait will then
              be shown in greyscale (.portrait img). */}
          <Plate className={styles.portrait} label="Plate I · The maker" caption={name}>
            <span className={styles.monogram} aria-hidden="true">
              {initials(name)}
            </span>
          </Plate>

          <div className={styles.text}>
            {about && about.blocks.length > 0 ? (
            <div className={styles.wall}>
              <ExhibitBlocks blocks={about.blocks} />
            </div>
          ) : null}

            {location ? (
              <dl className={ui.placard}>
                <div>
                  <dt>Location</dt>
                  <dd>{location}</dd>
                </div>
              </dl>
            ) : null}

            {about && about.languages.length > 0 ? (
              <section className={styles.placardSection} aria-labelledby="languages-title">
                <h2 id="languages-title" className={styles.placardTitle}>
                  Languages
                </h2>
                <dl className={ui.placard}>
                  {about.languages.map((entry) => (
                    <div key={entry.language}>
                      <dt>{labelFor(LANGUAGE_LEVELS, entry.level)}</dt>
                      <dd className={styles.entry}>{entry.language}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            {skillGroups.length > 0 || tools.length > 0 ? (
              <section id="skills" className={styles.placardSection} aria-labelledby="skills-title">
                <h2 id="skills-title" className={styles.placardTitle}>
                  Skills and tools
                </h2>
                <dl className={ui.placard}>
                  {skillGroups.map((group) => (
                    <div key={group.label}>
                      <dt>{group.label}</dt>
                      <dd>{group.names.join(' · ')}</dd>
                    </div>
                  ))}
                  {tools.length > 0 ? (
                    <div>
                      <dt>Tools</dt>
                      <dd>{tools.join(' · ')}</dd>
                    </div>
                  ) : null}
                </dl>
              </section>
            ) : null}

            {about && about.interests.length > 0 ? (
              <section className={styles.placardSection} aria-labelledby="interests-title">
                <h2 id="interests-title" className={styles.placardTitle}>
                  Interests
                </h2>
                <dl className={ui.placard}>
                  {about.interests.map((interest, index) => (
                    <div key={interest}>
                      <dt>No. {String(index + 1).padStart(2, '0')}</dt>
                      <dd className={styles.entry}>{interest}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </PageFrame>
  )
}
