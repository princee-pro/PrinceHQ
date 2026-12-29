import Link from 'next/link'

import { kit, PageHead, PageSection, Status } from '@/components/kit'
import library from '@/components/projects/library.module.css'
import { researchStyles as styles } from '@/components/research/Publication'
import { formatDate } from '@/content/format'
import { labelFor } from '@/content/options'
import { RESEARCH_KINDS, RESEARCH_SUBJECTS, WITH_RESULTS, WITHOUT_RESULTS } from '@/content/research'
import { ChartPlot } from '@/figures/ChartFigure'
import { getWings, listHomeProjects, listPublications, type PublicChart, type PublicPublicationCard } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/research', {
  title: 'Research',
  description: 'Computational investigations, technical notes and open questions in machine learning, statistics and AI systems, with data, code, limits and references.',
})

const hrefOf = (item: { slug: string }) => `/research/${item.slug}`
const subjectsOf = (item: PublicPublicationCard) => item.subjects.map((subject) => labelFor(RESEARCH_SUBJECTS, subject)).join(', ')

/** A chart in a list, with the names of its two scales. */
function Preview({ chart, large }: { chart: PublicChart; large?: boolean }) {
  return (
    <div>
      <p className={styles.scale}>{chart.yLabel}</p>
      <ChartPlot chart={chart} bare large={large} />
      <p className={styles.scale}>{chart.xLabel}</p>
    </div>
  )
}

/**
 * Research (ADR-0051): what was found first, then the shorter texts, what is
 * still running, what is only proposed, and the methods and rules behind all
 * of it. One choice, by field, that works without scripts.
 */
export default async function ResearchPage() {
  const [wings, publications, projects] = await Promise.all([getWings(), listPublications(), listHomeProjects()])
  const found = publications.filter((item) => WITH_RESULTS.includes(item.kind) && item.progress === 'complete')
  const [first, ...studies] = found
  const proposed = publications.filter((item) => WITHOUT_RESULTS.includes(item.kind) || item.progress === 'proposed')
  const running = publications.filter((item) => item.progress === 'ongoing' && !proposed.includes(item))
  const lighter = publications.filter((item) => !found.includes(item) && !proposed.includes(item) && !running.includes(item))
  const ongoing = projects.filter((project) => project.stage === 'research' || (project.gallery === 'flagship' && project.discipline.includes('research')))
  const subjects = RESEARCH_SUBJECTS.map((subject) => ({ ...subject, count: publications.filter((item) => item.subjects.includes(subject.value)).length })).filter(({ count }) => count > 0)
  // Methods used in the same places stand together, so that no title is repeated down the page.
  const methods = [...new Set(found.flatMap((item) => item.methods))].reduce<{ names: string[]; used: PublicPublicationCard[] }[]>((groups, method) => {
    const used = found.filter((item) => item.methods.includes(method))
    const same = groups.find((group) => group.used.length === used.length && group.used.every((item) => used.includes(item)))
    if (same) same.names.push(method)
    else groups.push({ names: [method], used })
    return groups
  }, [])

  return (
    <div className={styles.home}>
      <PageHead
        title="Research"
        lede={wings.research.intro ?? 'Questions examined with code, and what the answers cannot show.'}
        aside={
          <form className={styles.find} action="/search" role="search">
            <label className={kit.srOnly} htmlFor="find-research">
              Search the research
            </label>
            <input id="find-research" type="search" name="q" placeholder="Search the research" autoComplete="off" />
            <button type="submit">Search</button>
          </form>
        }
      >
        {subjects.length > 2 ? (
          <fieldset className={`${library.choices} ${styles.fields}`} data-choice-query="field" data-shelf="">
            <legend className={kit.srOnly}>Show one field</legend>
            {[{ value: '', label: 'All fields', count: publications.length }, ...subjects].map((choice) => (
              <label key={choice.value} id={choice.value || undefined}>
                <input type="radio" name="field" value={choice.value} defaultChecked={choice.value === ''} />
                <span>
                  {'short' in choice && choice.short ? choice.short : choice.label} <em>{choice.count}</em>
                </span>
              </label>
            ))}
          </fieldset>
        ) : null}
      </PageHead>

      {first ? (
        <section className={`${kit.section} ${styles.group}`} data-surface="white" aria-labelledby="investigations">
          <div className={kit.wrap}>
            <div className={kit.sectionHead}>
              <h2 className={kit.h2} id="investigations">
                Computational investigations
              </h2>
            </div>
            <article className={styles.featured} data-subjects={first.subjects.join(' ')}>
              <div>
                <p className={kit.label}>{labelFor(RESEARCH_KINDS, first.kind)}</p>
                <h3 className={kit.name}>
                  <Link href={hrefOf(first)}>{first.title}</Link>
                </h3>
                <p>{first.finding ?? first.abstract}</p>
                <dl>
                  <div>
                    <dt>Question</dt>
                    <dd>{first.question}</dd>
                  </div>
                  <div>
                    <dt>Fields</dt>
                    <dd>{subjectsOf(first)}</dd>
                  </div>
                  {first.methods.length > 0 ? (
                    <div>
                      <dt>Methods</dt>
                      <dd>{first.methods.join(', ')}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
              {first.chart ? <Preview chart={first.chart} large /> : null}
            </article>
            {studies.length > 0 ? (
              <ul className={`${styles.studies} ${styles.after}`}>
                {studies.map((item) => (
                  <li key={item.slug} data-subjects={item.subjects.join(' ')}>
                    <div>
                      <p className={kit.label}>{`${labelFor(RESEARCH_KINDS, item.kind)}${item.hasDemo ? ', with something to try' : ''}`}</p>
                      <h3 className={`${kit.h3} ${kit.name}`}>
                        <Link href={hrefOf(item)}>{item.title}</Link>
                      </h3>
                      <p className={kit.small}>{item.finding ?? item.abstract}</p>
                    </div>
                    {item.chart ? <Preview chart={item.chart} /> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {lighter.length > 0 ? (
        <PageSection id="publications" title="Technical notes and articles" className={styles.group}>
          <table className={kit.table}>
            <caption className={kit.srOnly}>Shorter texts, with their kind, fields and date</caption>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">What it explains</th>
                <th scope="col">Kind</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {lighter.map((item) => (
                <tr key={item.slug} data-subjects={item.subjects.join(' ')}>
                  <th scope="row" className={`${kit.name} ${styles.quarter}`}>
                    <Link href={hrefOf(item)}>{item.title}</Link>
                  </th>
                  <td data-column="What it explains">{item.finding ?? item.abstract}</td>
                  <td data-column="Kind">{labelFor(RESEARCH_KINDS, item.kind)}</td>
                  <td data-column="Date">{item.publishedOn ? formatDate(item.publishedOn) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PageSection>
      ) : null}

      {running.length + ongoing.length + proposed.length > 0 ? (
        <section className={`${kit.section} ${styles.group}`} data-surface="beige" aria-labelledby="ongoing">
          <div className={`${kit.wrap} ${styles.two}`}>
            <div>
              <h2 className={`${kit.h2} ${styles.above}`} id="ongoing">
                In progress
              </h2>
              <ul className={styles.lines}>
                {running.map((item) => (
                  <li key={item.slug} data-subjects={item.subjects.join(' ')}>
                    <h3 className={`${kit.h4} ${kit.name}`}>
                      <Link href={hrefOf(item)}>{item.title}</Link>
                    </h3>
                    <p className={kit.small}>{item.question ?? item.abstract}</p>
                  </li>
                ))}
                {ongoing.map((project) => (
                  <li key={project.slug}>
                    <h3 className={`${kit.h4} ${kit.name}`}>
                      <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                    </h3>
                    <p className={kit.small}>{project.question ?? project.summary}</p>
                    <Status stage={project.stage} note={project.stateNote} />
                  </li>
                ))}
              </ul>
            </div>
            {proposed.length > 0 ? (
              <div>
                <h2 className={`${kit.h2} ${styles.above}`}>Proposed, not started</h2>
                <ul className={styles.lines}>
                  {proposed.map((item) => (
                    <li key={item.slug} data-subjects={item.subjects.join(' ')}>
                      <h3 className={`${kit.h4} ${kit.name}`}>
                        <Link href={hrefOf(item)}>{item.title}</Link>
                      </h3>
                      <p className={kit.small}>{item.question ?? item.abstract}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {methods.length + wings.researchRules.length > 0 ? (
        <section className={kit.section} data-surface="white" aria-labelledby="methods">
          <div className={`${kit.wrap} ${styles.two}`}>
            {methods.length > 0 ? (
              <div>
                <h2 className={`${kit.h2} ${styles.above}`} id="methods">
                  Methods, and where they are used
                </h2>
                <dl className={styles.methods}>
                  {methods.map(({ names, used }) => (
                    <div key={names[0]}>
                      <dt>{names.join(', ')}</dt>
                      <dd>
                        {used.map((item, index) => (
                          <span key={item.slug}>
                            {index > 0 ? ', ' : ''}
                            <Link href={hrefOf(item)}>{item.title}</Link>
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            {wings.researchRules.length > 0 ? (
              <div>
                <h2 className={`${kit.h2} ${styles.above}`} id="rules">
                  Rules this research follows
                </h2>
                <ul className={styles.lines}>
                  {wings.researchRules.map(({ rule, why }) => (
                    <li key={rule}>
                      <p className={kit.h4}>{rule}</p>
                      {why ? <p className={kit.small}>{why}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  )
}
