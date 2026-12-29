import Link from 'next/link'

import { kit, PageHead, Status } from '@/components/kit'
import styles from '@/components/projects/library.module.css'
import type { DiagramKey } from '@/content/diagram-names'
import { plural } from '@/content/format'
import { PROJECT_CATEGORIES_SHORT } from '@/content/options'
import { COMPARE_HREF } from '@/content/compare'
import { Diagram } from '@/figures/diagrams'
import { getWings, listHomeProjects, listRooms, type PublicHomeProject, type PublicRoomCard } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/projects', {
  title: 'Projects',
  description: 'Two larger systems in development, the research and software around them, and designs that are not built yet. Each with its problem, its status and its technology.',
})

const DIAGRAM: Record<string, DiagramKey> = { axiis: 'diagram-axiis-system', 'fx-intelligence-lab': 'diagram-fxil-times' }

const techOf = (project: PublicHomeProject): string | null => project.madeWith ?? (project.stack.length > 0 ? project.stack.map((skill) => skill.name).join(', ') : null)

/** What a visitor can open: the source, a demonstration, the pages here. A private repository is said, not hidden. */
function Available({ project, rooms }: { project: PublicHomeProject; rooms: PublicRoomCard[] }) {
  const repository = project.links.find((link) => link.kind === 'repository')
  const others = project.links.filter((link) => link !== repository)
  return (
    <>
      {repository ? (
        <a href={repository.url} rel="noopener noreferrer">
          Public repository
        </a>
      ) : (
        'Private repository'
      )}
      {others.map((link) => (
        <span key={link.url}>
          , <a href={link.url} rel="noopener noreferrer">{link.label}</a>
        </span>
      ))}
      {rooms.length > 0 ? `, ${plural(rooms.length + 1, 'page')} of documentation here` : ''}
    </>
  )
}

function Meta({ project, rooms }: { project: PublicHomeProject; rooms: PublicRoomCard[] }) {
  const tech = techOf(project)
  return (
    <dl className={styles.meta}>
      <div>
        <dt>Status</dt>
        <dd>
          <Status stage={project.stage} note={project.stateNote} />
        </dd>
      </div>
      {project.role ? (
        <div>
          <dt>My role</dt>
          <dd>{project.role}</dd>
        </div>
      ) : null}
      {tech ? (
        <div>
          <dt>Built with</dt>
          <dd>{tech}</dd>
        </div>
      ) : null}
      <div>
        <dt>Available</dt>
        <dd>
          <Available project={project} rooms={rooms} />
        </dd>
      </div>
    </dl>
  )
}

function Problem({ project }: { project: PublicHomeProject }) {
  if (!project.problem) return null
  return (
    <p className={styles.problem}>
      <b>The problem.</b> {project.problem}
    </p>
  )
}

/**
 * Every project (ADR-0050), in three groups of different weight: what is
 * large and in development, what else exists, and what is only designed. One
 * choice, by field. It is a set of radio buttons and a stylesheet, so it works
 * without JavaScript; with it, the choice is also in the address.
 */
export default async function ProjectsPage() {
  const [wings, all] = await Promise.all([getWings(), listHomeProjects()])
  const rooms = new Map(await Promise.all(all.map(async (project) => [project.slug, await listRooms(project.slug)] as const)))
  const roomsOf = (project: PublicHomeProject) => rooms.get(project.slug) ?? []
  const major = all.filter((project) => project.gallery === 'flagship')
  const supporting = all.filter((project) => project.gallery !== 'flagship' && project.stage !== 'proposed')
  const proposed = all.filter((project) => project.gallery !== 'flagship' && project.stage === 'proposed')
  const fields = PROJECT_CATEGORIES_SHORT.map((category) => ({ ...category, count: all.filter((project) => project.category === category.value).length })).filter((field) => field.count > 0)

  return (
    <div className={styles.library}>
      <PageHead
        title={wings.work.heading ?? 'Projects'}
        lede={wings.work.intro ?? 'Two larger systems I am building, the research and software around them, and designs I have not built yet.'}
        actions={
          <>
            {fields.length > 1 ? (
              <fieldset className={styles.choices} data-choice-query="field" data-shelf="" id="kinds-title">
                <legend className={kit.srOnly}>Show one field</legend>
                {[{ value: '', label: 'All', count: all.length }, ...fields].map((choice) => (
                  <label key={choice.value} id={choice.value || undefined}>
                    <input type="radio" name="field" value={choice.value} defaultChecked={choice.value === ''} />
                    <span>
                      {choice.label} <em>{choice.count}</em>
                    </span>
                  </label>
                ))}
              </fieldset>
            ) : null}
            <Link className={kit.link} href={COMPARE_HREF}>
              Compare projects
            </Link>
          </>
        }
      />

      {major.length > 0 ? (
        <section className={`${kit.section} ${styles.group}`} data-surface="white" id="major" aria-labelledby="major-title">
          <div className={kit.wrap}>
            <h2 className={`${kit.h2} ${styles.groupTitle}`} id="major-title">
              Major projects
            </h2>
            {major.map((project) => (
              <article key={project.slug} className={styles.major} data-field={project.category ?? undefined}>
                <div>
                  <h3 className={`${styles.majorName} ${kit.name}`}>
                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                  </h3>
                  {project.summary ? <p>{project.summary}</p> : null}
                  <Problem project={project} />
                  <Meta project={project} rooms={roomsOf(project)} />
                </div>
                <div className={styles.majorSide}>
                  {DIAGRAM[project.slug] ? <Diagram name={DIAGRAM[project.slug]} /> : null}
                  {roomsOf(project).length > 0 ? (
                    <p className={kit.small}>
                      <span className={kit.quiet}>Read more: </span>
                      {roomsOf(project)
                        .slice(0, 4)
                        .map((room, index) => (
                          <span key={room.slug}>
                            {index > 0 ? ', ' : ''}
                            <Link href={`/projects/${project.slug}/${room.slug}`}>{room.label}</Link>
                          </span>
                        ))}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {supporting.length > 0 ? (
        <section className={`${kit.section} ${styles.group}`} data-surface="ivory" id="supporting" aria-labelledby="supporting-title">
          <div className={kit.wrap}>
            <h2 className={`${kit.h2} ${styles.groupTitle}`} id="supporting-title">
              Research and software
            </h2>
            <div className={styles.supporting}>
              {supporting.map((project) => (
                <article key={project.slug} data-field={project.category ?? undefined}>
                  <h3 className={`${kit.h3} ${kit.name}`}>
                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                  </h3>
                  {project.summary ? <p>{project.summary}</p> : null}
                  <Problem project={project} />
                  <Meta project={project} rooms={roomsOf(project)} />
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {proposed.length > 0 ? (
        <section className={`${kit.section} ${styles.group}`} data-surface="beige" id="proposed" aria-labelledby="proposed-title">
          <div className={kit.wrap}>
            <div className={kit.sectionHead}>
              <div>
                <h2 className={kit.h2} id="proposed-title">
                  Proposed designs
                </h2>
                <p>Written specifications for systems I have not built. Each page shows the idea, how it would be tested, and one part you can try.</p>
              </div>
            </div>
            <table className={`${kit.table} ${styles.proposed}`}>
              <caption className={kit.srOnly}>Proposed designs, with what each would do and its field</caption>
              <thead>
                <tr>
                  <th scope="col">Design</th>
                  <th scope="col">What it would do</th>
                  <th scope="col">Field</th>
                </tr>
              </thead>
              <tbody>
                {proposed.map((project) => (
                  <tr key={project.slug} data-field={project.category ?? undefined}>
                    <th scope="row" className={kit.name}>
                      <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                    </th>
                    <td data-column="What it would do">{project.summary?.replace(/^A design for /, '').replace(/^./, (letter) => letter.toUpperCase())}</td>
                    <td data-column="Field">{PROJECT_CATEGORIES_SHORT.find((category) => category.value === project.category)?.label ?? 'Initiative'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  )
}
