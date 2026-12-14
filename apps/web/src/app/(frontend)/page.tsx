import { DepthRuler, SpecimenLabel, WingEntrance } from '@/components/museum'
import { paragraphs, plural } from '@/content/format'
import { WINGS, type WingKey } from '@/content/wings'
import {
  getContactPublic,
  getProfile,
  getWings,
  listCredentialsGrouped,
  listDecisionRecords,
  listEducation,
  listExperience,
  listNotes,
  listProjects,
} from '@/server/public-data'

import pages from './_components/pages.module.css'
import styles from './page.module.css'

// Static generation, regenerated on demand by the publish hooks and otherwise
// after 60 seconds. `expireTime` (next.config.ts) is the 300-second hard
// ceiling for withdrawals (ADR-0008 R3, ADR-0010 D2).
export const revalidate = 60

export default async function AtriumPage() {
  const [profile, wings, contact, projects, credentials, experience, education, notes, decisions] = await Promise.all([
    getProfile(),
    getWings(),
    getContactPublic(),
    listProjects(),
    listCredentialsGrouped(),
    listExperience(),
    listEducation(),
    listNotes(),
    listDecisionRecords(),
  ])
  const inGallery = (gallery: string) => projects.filter((project) => project.gallery === gallery).length
  const credentialCount =
    credentials.programs.length +
    credentials.programs.reduce((total, program) => total + program.courses.length, 0) +
    credentials.standalone.length

  // Live counts: published, public records only.
  const counts: Partial<Record<WingKey, string>> = {
    work: plural(inGallery('flagship'), 'exhibit'),
    collections: plural(inGallery('collection'), 'cabinet'),
    laboratory: plural(inGallery('laboratory'), 'experiment'),
    archive: plural(credentialCount, 'credential'),
    record: plural(experience.length + education.length, 'entry', 'entries'),
    writing: plural(notes.length, 'note'),
    colophon: plural(decisions.length, 'decision record'),
  }

  return (
    <>
      <DepthRuler trail={[]} />
      <section className={styles.hero} aria-labelledby="hero-title">
        <SpecimenLabel>{wings.atrium.label ?? 'Atrium · Entrance hall'}</SpecimenLabel>
        <h1 id="hero-title" className={styles.name}>
          {profile?.name ?? 'PrinceHQ'}
        </h1>
        {profile?.positioningLine ? <p className={styles.positioning}>{profile.positioningLine}</p> : null}
        {profile?.nowLine ? (
          <p className={styles.now}>
            <span className={styles.label}>Now</span> <em>{profile.nowLine}</em>
          </p>
        ) : null}
        {contact.openTo.length > 0 ? (
          <SpecimenLabel className={styles.openTo}>
            <span className={styles.openToTitle}>Open to</span>
            {contact.openTo.map((line) => (
              <span key={line} className={styles.openToLine}>
                {line}
              </span>
            ))}
          </SpecimenLabel>
        ) : null}
      </section>

      <section className={styles.floorPlan} aria-labelledby="floor-plan-title">
        <header className={styles.floorPlanHeader}>
          <h2 id="floor-plan-title" className={styles.sectionTitle}>
            Floor plan
          </h2>
          {paragraphs(wings.atrium.intro).map((paragraph) => (
            <p key={paragraph} className={pages.intro}>
              {paragraph}
            </p>
          ))}
        </header>
        <div className={pages.entrances}>
          {WINGS.map((definition) => (
            <WingEntrance
              key={definition.key}
              href={definition.path}
              label={wings[definition.key].label ?? definition.defaultLabel}
              name={definition.name}
              intro={wings[definition.key].intro ?? definition.holds}
              count={counts[definition.key] ?? null}
            />
          ))}
        </div>
      </section>
    </>
  )
}
