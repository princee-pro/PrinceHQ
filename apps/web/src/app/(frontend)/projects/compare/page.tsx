import Link from 'next/link'

import { Drawing } from '@/components/drawing'
import { learningStyles, PageOpening } from '@/components/learning'
import { compareOpening } from '@/components/openings'
import { askedTwice, chosenFrom, COMPARE_FIELDS, COMPARE_HREF, compareHref, saysTogether, skillsBeside } from '@/content/compare'
import { plainList } from '@/content/format'
import { labelFor, PROJECT_CATEGORIES, PROJECT_NATURES } from '@/content/options'
import { stateOf } from '@/content/projects'
import { objectName } from '@/drawing'
import { listExhibits, listProjectsInFull, listRooms, type PublicProject } from '@/server/public-data'

import { queryValue, type SearchParams } from '../../_components/query'
import { shared } from '../../_components/shared'
import styles from './compare.module.css'

export const generateMetadata = () => shared('/projects/compare', { title: 'Compare projects', description: 'Two or three projects side by side: the question, the kind of work, where each one stands, and what they share.' })

type Way = { href: string; title: string }
/** What one project says on one line: a sentence, or links. */
type Cell = string | Way[] | null

const skillWays = (skills: { slug: string; name: string }[]): Way[] => skills.map((skill) => ({ href: `/skills/${skill.slug}`, title: skill.name }))
const says = (cell: Cell): boolean => cell !== null && cell.length > 0

/** Sets worth starting with: the two flagships, and three studies. */
const suggestions = (all: PublicProject[]): PublicProject[][] =>
  [all.filter((project) => project.gallery === 'flagship').slice(0, 2), all.filter((project) => project.nature === 'design-study').slice(0, 3)].filter((set) => set.length > 1)

function Told({ cell }: { cell: Cell }) {
  if (cell === null || cell.length === 0) return <span className={styles.none}>Nothing on record</span>
  if (typeof cell === 'string') return cell
  return (
    <ul className={styles.ways}>
      {cell.map((way) => (
        <li key={way.href}>
          <Link href={way.href}>{way.title}</Link>
        </li>
      ))}
    </ul>
  )
}

/** Projects side by side (S7-D). A form, so it works without scripts and every comparison has its own address. */
export default async function ComparePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const [all, rooms, exhibits] = await Promise.all([listProjectsInFull(), listRooms(), listExhibits()])
  const asked = COMPARE_FIELDS.map((field) => queryValue(params, field))
  const chosen = chosenFrom(all, asked)
  const trouble = askedTwice(all, asked)
  const { of: skills } = skillsBeside(chosen)

  const lines: { label: string; cells: Cell[] }[] = [
    { label: 'The question', cells: chosen.map((project) => project.question) },
    { label: 'In short', cells: chosen.map((project) => project.summary) },
    { label: 'What it is', cells: chosen.map((project) => labelFor(PROJECT_NATURES, project.nature)) },
    { label: 'Where it stands', cells: chosen.map(stateOf) },
    { label: 'Field', cells: chosen.map((project) => labelFor(PROJECT_CATEGORIES, project.category)) },
    { label: 'Skills they share', cells: chosen.map((project) => skillWays(skills.get(project.slug)?.shared ?? [])) },
    { label: 'Skills only here', cells: chosen.map((project) => skillWays(skills.get(project.slug)?.own ?? [])) },
    { label: 'Something to try', cells: chosen.map((project) => exhibits.filter((exhibit) => exhibit.project.slug === project.slug).map(({ href, title }) => ({ href, title }))) },
    { label: 'Pages inside', cells: chosen.map((project) => rooms.filter((room) => room.project === project.slug).map((room) => ({ href: `/projects/${project.slug}/${room.slug}`, title: room.label }))) },
  ].filter((line) => line.cells.some(says))

  return (
    <>
      <PageOpening
        trail={[{ label: 'Projects', href: '/projects' }]}
        title="Compare projects"
        lede="Put two or three of them side by side, to see what is really different and what I carry from one to the next."
        art={chosen.length < 2 ? compareOpening() : null}
      >
        <form className={styles.form} action={COMPARE_HREF} method="get">
          {COMPARE_FIELDS.map((field, at) => (
            <label key={field}>
              <span>{['The first', 'The second', 'A third, if you like'][at]}</span>
              <select name={field} defaultValue={chosen[at]?.slug ?? ''} required={at < 2}>
                <option value="">{at < 2 ? 'Choose a project' : 'No third one'}</option>
                {all.map((project) => (
                  <option key={project.slug} value={project.slug}>
                    {project.title}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="submit">Compare</button>
        </form>
        {trouble ? (
          <p className={styles.trouble} role="status">
            You chose {trouble.title} twice. Choose another project beside it.
          </p>
        ) : null}
        {chosen.length < 2 && suggestions(all).length > 0 ? (
          <p className={styles.starts}>
            Or start with{' '}
            {suggestions(all).map((set, index) => (
              <span key={set[0].slug}>
                {index > 0 ? ', or ' : ''}
                <Link href={compareHref(set.map((project) => project.slug))} rel="nofollow">
                  {plainList(set.map((project) => project.title))}
                </Link>
              </span>
            ))}
            .
          </p>
        ) : null}
      </PageOpening>

      {chosen.length > 1 ? (
        <section className={learningStyles.band} data-surface="paper" aria-labelledby="beside-title" data-count={chosen.length}>
          <div className={`${learningStyles.wrap} ${styles.beside}`}>
            <h2 id="beside-title" className={styles.says}>
              {saysTogether(chosen)}
            </h2>
            <ul className={styles.heads}>
              {chosen.map((project) => (
                <li key={project.slug}>
                  {project.figure ? <Drawing name={objectName(project.figure, project.standing, 'light')} /> : null}
                  <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                </li>
              ))}
            </ul>
            {lines.map((line) => (
              <div key={line.label} className={styles.line}>
                <h3>{line.label}</h3>
                <dl>
                  {line.cells.map((cell, at) => (
                    <div key={chosen[at].slug}>
                      <dt>{chosen[at].title}</dt>
                      <dd>
                        <Told cell={cell} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
