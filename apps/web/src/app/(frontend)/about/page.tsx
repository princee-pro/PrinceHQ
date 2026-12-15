import type { Metadata } from 'next'

import { ExhibitBlocks } from '@/components/blocks/ExhibitBlocks'
import { Plate, Section } from '@/components/museum'
import { initials } from '@/content/format'
import { DISCIPLINES, labelFor, LANGUAGE_LEVELS } from '@/content/options'
import { getAbout, getProfile, getSiteSettings, getWings, listSkills } from '@/server/public-data'

import pages from '../_components/pages.module.css'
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
    <>
      <WingHeader wingKey="about" wings={wings} />
      <div className={styles.layout}>
        {/* The portrait is a Media upload. Public pages show the monogram plate
            until the public media route exists (P1-05); the portrait will then
            be shown in greyscale (.portrait img). */}
        <Plate className={styles.portrait} label="Plate I · The maker" caption={name}>
          <span className={styles.monogram} aria-hidden="true">
            {initials(name)}
          </span>
        </Plate>

        <div className={pages.stack}>
          {about && about.blocks.length > 0 ? <ExhibitBlocks blocks={about.blocks} /> : null}

          <dl className={pages.facts}>
            {location ? (
              <div>
                <dt>Location</dt>
                <dd>{location}</dd>
              </div>
            ) : null}
          </dl>

          {about && about.languages.length > 0 ? (
            <Section id="languages-title" title="Languages">
              <dl className={pages.catalogue}>
                {about.languages.map((entry) => (
                  <div key={entry.language} className={`${pages.row} ${styles.language}`}>
                    <dt>{entry.language}</dt>
                    <dd className={pages.meta}>{labelFor(LANGUAGE_LEVELS, entry.level)}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}

          {skillGroups.length > 0 || tools.length > 0 ? (
            <Section id="skills-title" title="Skills and tools">
              {skillGroups.length > 0 ? (
                <dl className={pages.catalogue}>
                  {skillGroups.map((group) => (
                    <div key={group.label} className={pages.row}>
                      <dt className={pages.meta}>{group.label}</dt>
                      <dd>{group.names.join(', ')}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {tools.length > 0 ? (
                <div className={pages.row}>
                  <h3 className={pages.meta}>Tools</h3>
                  <ul className={pages.inlineList}>
                    {tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Section>
          ) : null}

          {about && about.interests.length > 0 ? (
            <Section id="interests-title" title="Interests">
              <ul className={pages.inlineList}>
                {about.interests.map((interest) => (
                  <li key={interest}>{interest}</li>
                ))}
              </ul>
            </Section>
          ) : null}
        </div>
      </div>
    </>
  )
}
