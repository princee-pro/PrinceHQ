import Link from 'next/link'

import { Drawing } from '@/components/drawing'
import { Plate, State } from '@/components/drawing/Plate'
import styles from '@/components/projects/wall.module.css'
import { compareHref, COMPARE_HREF, saysTogether } from '@/content/compare'
import { numberInWords, plainList } from '@/content/format'
import { PROJECT_CATEGORIES_SHORT } from '@/content/options'
import { STANDING_WORDS } from '@/content/projects'
import { hang } from '@/content/wall'
import { objectName, type Standing, STANDINGS } from '@/drawing'
import { getWings, listHomeProjects, type PublicHomeProject } from '@/server/public-data'
import ui from '@/styles/studio.module.css'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/projects', {
  title: 'Projects',
  description: 'Two systems in active development, and a library of data, software and AI projects, each with the question it asks.',
})

const KEY: Record<Standing, string> = { runs: 'Solid: it is built, and it runs', building: 'Half drawn: I am building it now', design: 'Outline: a design, not built' }
const RANK: Record<Standing, number> = { runs: 0, building: 0, design: 1 }

/** "Fourteen questions, and what became of them": counted, because it changes when a project is added. */
function sentence(projects: PublicHomeProject[]): string {
  const asked = projects.filter((project) => project.question).length
  const words = numberInWords(asked)
  return asked > 2 ? `${words[0].toUpperCase()}${words.slice(1)} questions, and what became of them` : 'Projects'
}

type Choice = { value: string; label: string; count?: number; standing?: Standing }

/** One set of choices. The value is also in the address, when the enhancement layer runs. */
function Choices({ name, legend, choices }: { name: string; legend: string; choices: Choice[] }) {
  return (
    <fieldset data-choice-query={name} data-shelf="">
      <legend>{legend}</legend>
      {choices.map((choice) => (
        <label key={choice.value} id={choice.value || undefined}>
          <input type="radio" name={name} value={choice.value} defaultChecked={choice.value === ''} />
          <span>
            {choice.standing ? <i data-standing={choice.standing} aria-hidden="true" /> : null}
            {choice.label}
            {choice.count === undefined ? null : <em>{choice.count}</em>}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

/** Three that stand, on one stone table: what each asks, how far it is, what it is made of. */
function Beside({ projects }: { projects: PublicHomeProject[] }) {
  const rows: { label: string; cells: (project: PublicHomeProject) => React.ReactNode }[] = [
    { label: 'The question', cells: (project) => project.question },
    { label: 'Where it stands', cells: (project) => <State standing={project.standing}>{project.stateNote}</State> },
    { label: 'Built with', cells: (project) => project.madeWith ?? plainList((project.stack.length > 0 ? project.stack : project.skills).slice(0, 5).map((skill) => skill.name)) },
  ]
  return (
    <section className={ui.band} data-surface="stone" id="beside" aria-labelledby="beside-title">
      <div className={ui.wrap}>
        <div className={styles.besideHead}>
          <h2 className={ui.page} id="beside-title">
            Side by side
          </h2>
          <Link className={ui.link} href={COMPARE_HREF}>
            Choose others
          </Link>
        </div>
        <div className={styles.figures} data-count={projects.length}>
          {projects.map((project) => (
            <div key={project.slug}>
              {project.figure ? <Drawing name={objectName(project.figure, project.standing, 'light')} /> : null}
              <h3 className={ui.name}>
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
              </h3>
            </div>
          ))}
        </div>
        <dl className={styles.beside} data-count={projects.length}>
          {rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              {projects.map((project) => (
                <dd key={project.slug} data-of={project.title}>
                  {row.cells(project)}
                </dd>
              ))}
            </div>
          ))}
          <div>
            <dt>What they share</dt>
            <dd className={styles.shared}>
              {saysTogether(projects)}{' '}
              <Link className={ui.link} href={compareHref(projects.map((project) => project.slug))}>
                All of it, line by line
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

/**
 * Every project (ADR-0049): a wall of objects, each on its own ground, solid,
 * half or outline as the work is. The choices are radio buttons and a
 * stylesheet, so they work without JavaScript and the page is one static file
 * (ADR-0023). With the enhancement layer they are also in the address:
 * /projects?field=ai-ml&state=building.
 */
export default async function ProjectsPage() {
  const [wings, all] = await Promise.all([getWings(), listHomeProjects()])
  // What has no drawing is an intention: it is named below the wall, not hung on it.
  const drawn = all.filter((project) => project.figure)
  const intentions = all.filter((project) => !project.figure)
  const flagships = drawn.filter((project) => project.gallery === 'flagship').sort((a, b) => Number(b.figure === 'gate') - Number(a.figure === 'gate'))
  const others = drawn.filter((project) => project.gallery !== 'flagship').sort((a, b) => RANK[a.standing] - RANK[b.standing])
  const wall = [...flagships, ...others]
  const places = hang(flagships.length, others.length)
  const fields = PROJECT_CATEGORIES_SHORT.map((category) => ({ value: category.value, label: category.label, count: wall.filter((project) => project.category === category.value).length })).filter((field) => field.count > 0)
  const states = STANDINGS.filter((standing) => wall.some((project) => project.standing === standing))
  const empty = fields.flatMap((field) => states.filter((state) => !wall.some((project) => project.category === field.value && project.standing === state)).map((state) => ({ field, state })))
  const standing = others.filter((project) => project.standing !== 'design' && project.category === 'software-engineering')
  const beside = (standing.length > 1 ? standing : others).slice(0, 3)

  return (
    <>
      <section className={`${styles.head} ${styles.library}`} data-surface="dark" aria-labelledby="projects-name">
        <div className={ui.wrap}>
          <div className={styles.top}>
            <h1 className={ui.page} id="projects-name">
              {wings.work.heading ?? sentence(all)}
            </h1>
            <ul className={styles.key} aria-label="How to read the drawings">
              {STANDINGS.map((state) => (
                <li key={state}>
                  <Drawing name={objectName('block', state, 'dark')} soon />
                  {KEY[state]}
                </li>
              ))}
            </ul>
            {wings.work.intro ? <p className={ui.read}>{wings.work.intro}</p> : null}
          </div>
          <div className={styles.choices} id="kinds-title">
            {fields.length > 1 ? <Choices name="field" legend="Show one field" choices={[{ value: '', label: 'Everything', count: wall.length }, ...fields]} /> : null}
            {states.length > 1 ? <Choices name="state" legend="Show one state" choices={[{ value: '', label: 'Any state' }, ...states.map((state) => ({ value: state, label: STANDING_WORDS[state], standing: state }))]} /> : null}
          </div>
          <ul className={styles.wall} id="wall">
            {wall.map((project, index) => (
              <li key={project.slug} data-span={places[index].span} data-row={places[index].row} data-field={project.category ?? undefined} data-state={project.standing}>
                <Plate project={project} level={2} size={places[index].row === 'flagship' ? 'large' : 'plain'} />
              </li>
            ))}
          </ul>
          {empty.map(({ field, state }) => (
            <p key={`${field.value} ${state}`} className={`${ui.head} ${styles.none}`} data-none={`${field.value} ${state}`}>
              Nothing here is both {field.label} and “{STANDING_WORDS[state]}”. Choose any state to see the rest.
            </p>
          ))}
          {intentions.length > 0 ? (
            <div className={styles.foot}>
              {intentions.map((project) => (
                <p key={project.slug}>
                  And one that is still an intention:{' '}
                  <Link className={ui.link} href={`/projects/${project.slug}`}>
                    {project.title}
                  </Link>
                  . {project.tagline ?? project.summary}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {beside.length > 1 ? <Beside projects={beside} /> : null}
    </>
  )
}
