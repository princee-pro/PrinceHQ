import Link from 'next/link'

import { Certificate } from '@/components/credentials/Certificate'
import { LinkedHeading, learningStyles, SkillLinks } from '@/components/learning'
import { formatDate, formatDay, formatPeriod, type Period, plural, siteNameOf } from '@/content/format'
import { type Applied, type Arrangement, type Entry, type Proof, type Rail } from '@/content/library'
import type { PublicCredential } from '@/server/public-data'

import styles from './library.module.css'

const PROOF_SHORT: Record<Proof, string> = { both: 'certificate, and a page to check it', link: 'a page to check it', picture: 'certificate', none: 'nothing to check yet' }
export const panelId = (id: number): string => `c-${id}`

/** A sheet of paper, filled when there is something to check. */
const Sheet = ({ proof }: { proof: Proof }) => <span className={styles.sheet} data-proof={proof === 'none' ? 'none' : 'some'} aria-hidden="true" />

const W = 1312
const SHEET = { w: 26, h: 20, step: 12 }
const ROW = 36

/**
 * The certificates on a line of time. The index says the same in words, so
 * this is for the eye and the pointer. A drawing, because the site allows no
 * inline style.
 */
function Timeline({ rail, titles }: { rail: Rail; titles: ReadonlyMap<number, string> }) {
  const line = SHEET.h + (rail.levels - 1) * SHEET.step + 12
  const rows = Math.max(...rail.programmes.map(({ row }) => row)) + 1
  const x = (percent: number) => Number(((percent / 100) * (W - SHEET.w)).toFixed(1))
  return (
    <svg className={styles.rail} viewBox={`0 0 ${W} ${line + rows * ROW + 28}`} aria-hidden="true" focusable="false">
      {rail.sheets.map((sheet) => (
        <rect key={sheet.id} className={styles.pile} data-entry={sheet.id} data-proof={sheet.proof === 'none' ? 'none' : 'some'} x={x(sheet.x)} y={line - 6 - SHEET.h - sheet.level * SHEET.step} width={SHEET.w} height={SHEET.h}>
          <title>{titles.get(sheet.id)}</title>
        </rect>
      ))}
      <path className={styles.axis} d={`M0 ${line}H${W}`} />
      {rail.programmes.map((bar) => (
        <g key={bar.id} className={styles.bar} data-entry={bar.id}>
          <rect x={x(bar.from)} y={line + 10 + bar.row * ROW} width={Math.max(4, x(bar.to) - x(bar.from) - 6)} height="3" />
          <text x={x(bar.from)} y={line + 32 + bar.row * ROW}>
            {short(bar.title, x(bar.to) - x(bar.from))}
          </text>
        </g>
      ))}
      {rail.years.map((year) => (
        <text key={year.label} className={styles.year} x={x(year.x)} y={line + rows * ROW + 24}>
          {year.label}
        </text>
      ))}
    </svg>
  )
}

/** As much of a title as fits over its bar, at about 7.4 units a letter. */
function short(title: string, width: number): string {
  const fits = Math.floor(width / 7.4)
  if (title.length <= fits) return title
  const cut = title.slice(0, Math.max(3, fits - 1))
  return `${cut.slice(0, cut.lastIndexOf(' ') > 6 ? cut.lastIndexOf(' ') : undefined)}…`
}

const whenOf = (entry: Entry): string | null => (entry.isProgramme && entry.within ? formatPeriod(entry.within as Period) : entry.day ? formatDate(entry.day) : null)

/** The index as it is without scripts: by programme. The other arrangements are made from the same rows (library.js). */
function Index({ arrangement, entries }: { arrangement: Arrangement; entries: ReadonlyMap<number, Entry> }) {
  return (
    <div data-library-groups="">
      {arrangement.groups.map((group, index) => (
        <details key={group.key} className={styles.group} open={index === arrangement.groups.findIndex(({ entries: ids }) => ids.some((id) => entries.get(id)?.proof === 'both')) || undefined}>
          <summary>
            <span className={styles.groupTitle}>{group.title}</span>
            <span className={styles.groupCount}>{group.entries.length}</span>
          </summary>
          {group.note ? <p className={styles.groupNote}>{group.note}</p> : null}
          <ul>
            {group.entries.map((id) => {
              const entry = entries.get(id)
              if (!entry) return null
              return (
                <li key={id} className={styles.entry}>
                  <a href={`#${panelId(id)}`} data-entry={id}>
                    <Sheet proof={entry.proof} />
                    <span className={styles.entryTitle}>{entry.title}</span>
                    <span className={styles.entryWhen}>{entry.isProgramme ? 'The programme' : whenOf(entry)}</span>
                    <span className={styles.srOnly}>, {PROOF_SHORT[entry.proof]}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </details>
      ))}
    </div>
  )
}

export type PanelData = {
  entry: Entry
  credential: PublicCredential
  href: string | null
  applied: Applied[]
  /** Its place among the courses of its programme, when their order is known. */
  position: { number: number; of: number } | null
}

function Panel({ panel, first }: { panel: PanelData; first: boolean }) {
  const { entry, credential, href, applied, position } = panel
  const site = credential.verificationUrl ? siteNameOf(credential.verificationUrl) : null
  const used = applied.filter(({ places }) => places.length > 0)
  const others = applied.filter(({ places }) => places.length === 0)
  const title = `${panelId(entry.id)}-title`
  return (
    <article id={panelId(entry.id)} className={styles.panel} data-panel={entry.id} data-first={first ? '' : undefined} aria-labelledby={title}>
      {credential.certificate ? (
        <Certificate image={credential.certificate} title={credential.title} dialogId={`${panelId(entry.id)}-full`} />
      ) : (
        <div className={styles.empty}>
          <p>
            {entry.title}
            <span>The certificate is not on this site yet, so there is nothing here to check.</span>
          </p>
        </div>
      )}
      <header className={styles.panelHead}>
        <h3 id={title} tabIndex={-1}>
          {entry.title}
        </h3>
        <p>
          {[
            entry.institution,
            entry.isProgramme && entry.within ? formatPeriod(entry.within as Period) : entry.day ? `Completed on ${formatDay(entry.day)}` : entry.within ? `Taken between ${formatPeriod(entry.within as Period).replace(' to ', ' and ')}` : null,
            position ? `Course ${position.number} of ${position.of}` : null,
          ]
            .filter(Boolean)
            .join('. ')}
          .
        </p>
        <p className={styles.actions}>
          {credential.verificationUrl ? (
            <a href={credential.verificationUrl} rel="noopener noreferrer" aria-label={`Verify${site ? ` at ${site}` : ''}: ${entry.title}`}>
              Verify{site ? ` at ${site}` : ''}
            </a>
          ) : null}
          {href ? <Link href={href}>Everything about it</Link> : null}
        </p>
      </header>
      {credential.syllabus.length > 0 ? (
        <div className={styles.part}>
          <h4>What it covered</h4>
          <ul className={styles.topics}>
            {credential.syllabus.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {used.length > 0 ? (
        <div className={styles.part}>
          <h4>Where I put it to work</h4>
          <dl className={styles.applied}>
            {used.map(({ skill, places }) => (
              <div key={skill.slug}>
                <dt>
                  <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
                </dt>
                <dd>
                  {places.slice(0, 4).map((place, index) => (
                    <span key={`${place.kind}-${place.title}`}>
                      {index > 0 ? ', ' : null}
                      {place.href ? <Link href={place.href}>{place.title}</Link> : place.title}
                    </span>
                  ))}
                  {places.length > 4 ? `, and ${places.length - 4} more` : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      {/* What no record of mine puts to work. That is not a claim that I never used it. */}
      {others.length > 0 ? (
        <div className={styles.part}>
          <h4>{used.length > 0 ? 'It also taught' : 'It taught'}</h4>
          <SkillLinks skills={others.map(({ skill }) => skill)} label={`Skills from ${entry.title}`} />
        </div>
      ) : null}
    </article>
  )
}

/**
 * The credential library (ADR-0037): an index that can be arranged by what a
 * visitor looks for, and beside it one certificate at a time, large. Without
 * scripts the index stands by programme, and a link opens its certificate
 * (:target).
 */
export function CredentialLibrary({ entries, arrangements, rail, panels }: { entries: Entry[]; arrangements: Arrangement[]; rail: Rail | null; panels: PanelData[] }) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  const first = entries.find(({ proof }) => proof === 'both')?.id ?? entries[0]?.id
  const checkable = entries.filter(({ proof }) => proof === 'both' || proof === 'link').length
  const [standard] = arrangements
  return (
    <section className={`${learningStyles.band} ${styles.library}`} data-surface="dark" aria-labelledby="library" data-library="">
      <div className={learningStyles.wrap}>
        <div className={learningStyles.bandHead}>
          <LinkedHeading id="library" title="The library" />
          <p className={learningStyles.lede}>
            {plural(entries.length, 'entry', 'entries')}. {checkable} can be checked at the issuer today. The filled sheets have a certificate behind them, the hollow ones do not yet.
          </p>
        </div>
        {rail ? <Timeline rail={rail} titles={new Map(entries.map(({ id, title }) => [id, title]))} /> : null}
        <div className={styles.controls} data-library-controls="" hidden>
          <fieldset>
            <legend>Arrange by</legend>
            {arrangements.map(({ key, label }) => (
              <label key={key}>
                <input type="radio" name="library-by" value={key} defaultChecked={key === standard.key} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <label className={styles.find}>
            <span>Find a course, a skill or a topic</span>
            <input type="search" data-library-find="" autoComplete="off" spellCheck={false} />
          </label>
        </div>
        <p className={styles.srOnly} role="status" data-library-says="" />
        <div className={styles.room}>
          <nav className={styles.index} aria-label="The index of the library">
            <Index arrangement={standard} entries={byId} />
            <p className={styles.nothing} data-library-nothing="" hidden>
              Nothing here has that word in its name, its skills or its topics.
            </p>
          </nav>
          <div className={styles.viewer} data-library-viewer="">
            <div className={styles.steps} data-library-steps="" hidden>
              <button type="button" data-library-step="-1">
                Previous
              </button>
              <button type="button" data-library-step="1">
                Next
              </button>
            </div>
            {panels.map((panel) => (
              <Panel key={panel.entry.id} panel={panel} first={panel.entry.id === first} />
            ))}
          </div>
        </div>
        <script type="application/json" data-library-data="" dangerouslySetInnerHTML={{ __html: JSON.stringify(arrangements).replace(/</g, '\\u003c') }} />
      </div>
    </section>
  )
}
