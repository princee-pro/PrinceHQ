import Link from 'next/link'

import ui from '@/components/strata/ui.module.css'
import { lastWordItalic, roomLabel, wordPerLine } from '@/components/strata/text'
import { VerifyStamp } from '@/components/strata/VerifyStamp'
import { Vitrine } from '@/components/strata/Vitrine'
import { placard, roman } from '@/content/climate'
import { paragraphs, plural } from '@/content/format'
import { depthLabel, ROOM_WINGS, STRATA_WINGS, wing, WINGS, type WingKey } from '@/content/wings'
import { channelAvailability } from '@/server/correspondence/channels'
import {
  getContactPublic,
  getProfile,
  getWings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listFlagships,
  listNotes,
  listProjects,
  listSkills,
} from '@/server/public-data'

import { PageFrame } from './_components/frame'
import styles from './page.module.css'

// Static generation, regenerated on demand by the publish hooks and otherwise
// after 60 seconds. `expireTime` (next.config.ts) is the 300-second hard
// ceiling for withdrawals (ADR-0008 R3, ADR-0010 D2).
export const revalidate = 60

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

export default async function AtriumPage() {
  const [profile, wings, contact, flagships, projects, credentials, experience, education, notes, skills, channels] =
    await Promise.all([
      getProfile(),
      getWings(),
      getContactPublic(),
      listFlagships(),
      listProjects(),
      listCredentialsGrouped(),
      listExperience(),
      listEducation(),
      listNotes(),
      listSkills(),
      channelAvailability(),
    ])
  const inGallery = (gallery: string) => projects.filter((project) => project.gallery === gallery).length
  const credentialCount =
    credentials.programs.length +
    credentials.programs.reduce((total, program) => total + program.courses.length, 0) +
    credentials.standalone.length
  // The Record's strata that hold entries: Works, Credentials, Practice, Formation.
  const strata = [projects.length, credentialCount, experience.length, education.length].filter((n) => n > 0).length

  // Live counts: published, public records only. Zero reads "In preparation".
  const counts: Record<(typeof STRATA_WINGS)[number], [number, string]> = {
    work: [flagships.length, plural(flagships.length, 'exhibit')],
    collections: [inGallery('collection'), plural(inGallery('collection'), 'cabinet')],
    laboratory: [inGallery('laboratory'), plural(inGallery('laboratory'), 'experiment')],
    archive: [credentialCount, plural(credentialCount, 'credential')],
    record: [strata, plural(strata, 'stratum', 'strata')],
    writing: [notes.length, plural(notes.length, 'note')],
  }
  const label = (key: WingKey) => wings[key].label ?? wing(key).defaultLabel
  const name = profile?.name ?? 'PrinceHQ'
  const plate = placard(profile?.positioningLine)
  const work = wing('work')
  const desk = wing('correspondence')

  return (
    <PageFrame wing="atrium">
      <section className={cx(ui.wrap, styles.hero)} aria-labelledby="hero-title">
        <div className={styles.heroText}>
          <p className={ui.kicker}>{wings.atrium.label ?? `Atrium · ${depthLabel(0)}`}</p>
          <h1 id="hero-title" className={cx(ui.h1, styles.name)}>
            {wordPerLine(name)}
          </h1>
          {plate ? (
            <div className={styles.placard}>
              <p className={styles.placardTitle}>{plate.title}</p>
              {plate.lines.length > 0 ? (
                <ol className={styles.placardLines}>
                  {plate.lines.map((line, index) => (
                    <li key={line}>
                      <span className={styles.numeral} aria-hidden="true">
                        {roman(index + 1).toLowerCase()}.
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
          ) : null}
          {profile?.nowLine ? (
            <p className={styles.now}>
              <span className={styles.nowLabel}>Now</span>
              <span className={styles.nowText}>{profile.nowLine}</span>
            </p>
          ) : null}
          <div className={cx(ui.buttons, styles.actions)}>
            <a className={ui.button} href="#vaults">
              Descend to the flagship vaults <span aria-hidden="true">↓</span>
            </a>
            <Link className={ui.buttonGhost} href={wing('record').path}>
              Read the Record
            </Link>
          </div>
          {contact.openTo.length > 0 ? (
            <p className={styles.openTo}>
              <span className={styles.openToTitle}>
                <span aria-hidden="true">● </span>Open to
              </span>
              {contact.openTo.map((line) => (
                <span key={line}>{line}</span>
              ))}
              {contact.timezoneLabel ? <span>{contact.timezoneLabel}</span> : null}
            </p>
          ) : null}
        </div>

        <figure className={styles.section} aria-labelledby="section-caption">
          <figcaption id="section-caption" className={styles.sectionCaption}>
            <span>Plate 0 · The museum, cut in section</span>
            <span aria-hidden="true">Scale 1:∞</span>
          </figcaption>
          <div className={styles.facade} aria-hidden="true">
            <span className={styles.roof} />
            <span className={styles.cornice} />
            <span className={styles.columns}>
              <span />
              <span />
              <span />
              <span className={styles.door} />
              <span />
              <span />
              <span />
            </span>
          </div>
          <span className={styles.ground} aria-hidden="true" />
          <ul className={styles.strata}>
            {STRATA_WINGS.map((key) => {
              const [count, text] = counts[key]
              const definition = wing(key)
              return (
                <li key={key}>
                  <Link className={styles.stratum} data-wing={key} href={definition.path}>
                    <span className={styles.stratumDepth}>{depthLabel(definition.depth ?? 0)}</span>
                    <span className={styles.stratumName}>{definition.name}</span>
                    {count > 0 ? (
                      <span className={styles.stratumCount}>
                        {text} <span aria-hidden="true">→</span>
                      </span>
                    ) : (
                      <span className={cx(styles.stratumCount, styles.preparing)}>In preparation</span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
          <ul className={styles.rooms}>
            {ROOM_WINGS.map((key) => (
              <li key={key}>
                <Link href={wing(key).path}>
                  <span className={styles.roomMark}>{wing(key).mark}</span>
                  <span className={styles.roomName}>{wing(key).name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </figure>
      </section>

      <section id="vaults" className={ui.band} aria-labelledby="vaults-title">
        <div className={ui.wrap}>
          <div className={ui.headRow}>
            <div className={ui.headMain}>
              <p className={ui.kicker}>
                {depthLabel(work.depth ?? 0)} · {label('work')}
              </p>
              <h2 id="vaults-title" className={ui.h2Feature}>
                {lastWordItalic(work.name)}
              </h2>
            </div>
            <div className={cx(ui.headAside, ui.lede)}>
              {paragraphs(wings.work.intro ?? work.holds).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          {flagships.length > 0 ? (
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
                />
              ))}
            </div>
          ) : (
            <p className={ui.empty}>In preparation</p>
          )}
        </div>
      </section>

      <section className={ui.band} data-tone="paper" aria-labelledby="evidence-title">
        <div className={cx(ui.wrap, styles.evidence)}>
          <div className={styles.evidenceMain}>
            <p className={ui.kicker}>Evidence, not adjectives</p>
            <h2 id="evidence-title" className={cx(ui.h2, styles.evidenceTitle)}>
              Checked at <em>the source.</em>
            </h2>
            <ul className={styles.counts}>
              <li>
                <Link href={wing('archive').path}>
                  <span className={styles.countNumber}>{credentialCount}</span>
                  <span className={styles.countText}>
                    {credentialCount === 1 ? 'credential' : 'credentials'}, in the {wing('archive').name.toLowerCase()}
                  </span>
                </Link>
              </li>
              <li>
                <Link href={work.path}>
                  <span className={styles.countNumber}>{flagships.length}</span>
                  <span className={styles.countText}>
                    flagship {flagships.length === 1 ? 'system' : 'systems'}, each exhibited in full
                  </span>
                </Link>
              </li>
              <li>
                <Link href={`${wing('about').path}#skills`}>
                  <span className={styles.countNumber}>{skills.length}</span>
                  <span className={styles.countText}>
                    {skills.length === 1 ? 'skill and tool' : 'skills and tools'}, with the maker
                  </span>
                </Link>
              </li>
            </ul>
          </div>
          <Link className={styles.stamp} href={wing('archive').path}>
            <span className={ui.srOnly}>Verify at source: the {wing('archive').name}</span>
            <VerifyStamp />
          </Link>
        </div>
      </section>

      <section className={ui.band} aria-labelledby="plan-title">
        <div className={ui.wrap}>
          <p className={ui.kicker}>Plate I · The floor plan</p>
          <h2 id="plan-title" className={cx(ui.h2, styles.planTitle)}>
            {plural(WINGS.length - 1, 'further room')}. <em>Walk in any order.</em>
          </h2>
          {wings.atrium.intro ? (
            <div className={cx(ui.prose, styles.planIntro)}>
              {paragraphs(wings.atrium.intro).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          ) : null}
          <ul className={styles.plan}>
            {WINGS.filter((definition) => definition.key !== 'work').map((definition) => (
              <li key={definition.key} className={styles.room}>
                <Link href={definition.path} className={ui.stretched}>
                  <span className={styles.roomLabel}>{roomLabel(label(definition.key))}</span>
                  <span className={styles.roomTitle}>{definition.name}</span>
                </Link>
                <p className={styles.roomHolds}>{paragraphs(wings[definition.key].intro ?? definition.holds)[0]}</p>
                <span className={styles.doorArc} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={ui.band} data-tone="paper" aria-labelledby="desk-title">
        <div className={cx(ui.wrap, styles.desk)}>
          <div className={styles.deskText}>
            <p className={ui.kicker}>{label('correspondence')}</p>
            <h2 id="desk-title" className={ui.h2Feature}>
              Write to <em>the desk.</em>
            </h2>
            {wings.correspondence.intro ? (
              <div className={cx(ui.prose, styles.deskIntro)}>
                {paragraphs(wings.correspondence.intro).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : null}
          </div>
          <div className={styles.deskActions}>
            <Link className={ui.button} href={`${desk.path}#write`}>
              Write a letter <span aria-hidden="true">→</span>
            </Link>
            {contact.bookingUrl ? (
              <a className={ui.buttonGhost} href={contact.bookingUrl} rel="noopener">
                {contact.bookingLabel ?? 'Book a conversation'} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
            {channels.email || channels.whatsapp ? (
              <div className={styles.channels}>
                {channels.email ? (
                  <form method="post" action="/correspondence/email">
                    <button className={styles.channel} type="submit">
                      Reveal the email
                    </button>
                  </form>
                ) : null}
                {channels.whatsapp ? (
                  <form method="post" action="/correspondence/whatsapp">
                    <button className={styles.channel} type="submit">
                      WhatsApp
                    </button>
                  </form>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </PageFrame>
  )
}
