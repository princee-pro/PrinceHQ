import Link from 'next/link'

import { Facts, kit, PageSection, Status } from '@/components/kit'
import { Diagram } from '@/figures/diagrams'
import { ChartPlot } from '@/figures/ChartFigure'
import { formatDate, formatPeriod, plural } from '@/content/format'
import { labelFor, LANGUAGE_LEVELS, NOTE_KINDS, WORK_MODES } from '@/content/options'
import { programmesByCompletion, proofWords } from '@/content/record'
import { RESEARCH_KINDS } from '@/content/research'
import type { DiagramKey } from '@/content/diagram-names'
import type { PublicAbout, PublicAction, PublicContact, PublicExperience, PublicHomeProject, PublicNoteCard, PublicPortrait, PublicProfile, PublicProfileLink, PublicProgram, PublicPublicationCard, PublicSkill, PublicStudy } from '@/server/public-data'

import styles from './home.module.css'

// The homepage (ADR-0050): who he is, then the work, the research and the
// record. Each section answers one question and leads on. Everything comes
// from published records; a section with nothing to show is left out.

const PORTRAIT_SIZES = '(width <= 48rem) 150px, 300px'

export function Introduction({ name, profile, lede, actions, portrait, profiles, languages, research }: { name: string; profile: PublicProfile | null; lede: string | null; actions: PublicAction[]; portrait: PublicPortrait | null; profiles: PublicProfileLink[]; languages: PublicAbout['languages']; /** There is research to read. */ research: boolean }) {
  return (
    <section className={styles.intro} data-surface="ivory" aria-labelledby="name">
      <div className={`${kit.wrap} ${portrait ? styles.introGrid : ''}`}>
        <div className={styles.introText}>
          <h1 className={styles.name} id="name">
            {name}
          </h1>
          {profile?.title ? <p className={styles.role}>{profile.title}</p> : null}
          {lede ? <p className={styles.lede}>{lede}</p> : null}
          <div className={kit.actions}>
            {actions.map((action, index) => (
              <Link key={action.href} className={index === 0 ? kit.button : kit.outline} href={action.href}>
                {action.label}
              </Link>
            ))}
            {research ? (
              <Link className={kit.outline} href="/research">
                Read the research
              </Link>
            ) : null}
            {profiles.slice(0, 2).map((link) => (
              <a key={link.url} className={kit.link} href={link.url} rel="me noopener noreferrer">
                {link.network}
              </a>
            ))}
          </div>
        </div>
        {portrait ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.portrait}
            src={portrait.sources[0].url}
            srcSet={portrait.sources.map((source) => `${source.url} ${source.width}w`).join(', ')}
            sizes={PORTRAIT_SIZES}
            width={portrait.width}
            height={portrait.height}
            alt={portrait.alt}
            data-focus-x={portrait.focusX}
            data-focus-y={portrait.focusY}
            fetchPriority="high"
            decoding="async"
          />
        ) : null}
        <div className={styles.introFacts}>
          <Facts
            facts={[
              ...(profile?.nowLine ? [{ label: 'Now', value: profile.nowLine }] : []),
              ...(profile?.location ? [{ label: 'Based in', value: profile.location }] : []),
              ...(languages.length > 0 ? [{ label: 'Languages', value: languages.map(({ language, level }) => `${language} (${labelFor(LANGUAGE_LEVELS, level).toLowerCase()})`).join(', ') }] : []),
            ]}
          />
        </div>
      </div>
    </section>
  )
}

/** The diagram a flagship shows here: drawn from its own documents. */
const FLAGSHIP_DIAGRAM: Record<string, DiagramKey> = { axiis: 'diagram-axiis-system', 'fx-intelligence-lab': 'diagram-fxil-split' }

const techOf = (project: PublicHomeProject): string | null => project.madeWith ?? (project.stack.length > 0 ? project.stack.map((skill) => skill.name).join(', ') : null)

export function Projects({ heading, lede, major, others, total }: { heading: string | null; lede: string | null; major: PublicHomeProject[]; others: PublicHomeProject[]; total: number }) {
  return (
    <PageSection id="projects" title={heading ?? 'Selected projects'} lede={lede} ground="white" more={{ label: `All ${total} projects`, href: '/projects' }}>
      {major.length > 0 ? (
        <ul className={styles.major}>
          {major.map((project) => (
            <li key={project.slug} data-surface="ivory">
              <div className={styles.majorText}>
                <h3 className={`${kit.h3} ${kit.name}`}>
                  <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                </h3>
                {project.summary ? <p>{project.summary}</p> : null}
                <dl className={styles.meta}>
                  <div>
                    <dt>Status</dt>
                    <dd>
                      <Status stage={project.stage} note={project.stateNote} />
                    </dd>
                  </div>
                  {techOf(project) ? (
                    <div>
                      <dt>Built with</dt>
                      <dd>{techOf(project)}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
              {FLAGSHIP_DIAGRAM[project.slug] ? (
                <div className={styles.majorFigure}>
                  <Diagram name={FLAGSHIP_DIAGRAM[project.slug]} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {others.length > 0 ? (
        <table className={`${kit.table} ${styles.others}`}>
          <caption className={kit.srOnly}>Four more projects, with what each one does and where it stands</caption>
          <thead>
            <tr>
              <th scope="col">Also</th>
              <th scope="col">What it does</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {others.map((project) => (
              <tr key={project.slug}>
                <th scope="row" className={kit.name}>
                  <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                </th>
                <td data-column="What it does">{project.summary}</td>
                <td data-column="Status">
                  <Status stage={project.stage} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </PageSection>
  )
}

const researchHref = (item: { slug: string }) => `/research/${item.slug}`
const said = (item: PublicPublicationCard) => item.finding ?? item.abstract

export function Research({ items }: { items: PublicPublicationCard[] }) {
  const [first, ...rest] = items
  return (
    <PageSection id="research" title="Research" lede="Questions examined with code. Every number comes from an experiment that can be repeated. None of it is peer-reviewed." more={{ label: 'All research', href: '/research' }}>
      <div className={styles.research}>
        <article className={styles.lead} data-surface="white">
          <div>
            <p className={kit.label}>{labelFor(RESEARCH_KINDS, first.kind)}</p>
            <h3 className={`${kit.h3} ${kit.name}`}>
              <Link href={researchHref(first)}>{first.title}</Link>
            </h3>
            {said(first) ? <p>{said(first)}</p> : null}
          </div>
          {first.chart ? (
            <figure>
              <figcaption className={kit.label}>{first.chart.yLabel}</figcaption>
              <ChartPlot chart={first.chart} bare />
              <p className={`${kit.label} ${styles.across}`}>{first.chart.xLabel}</p>
            </figure>
          ) : null}
        </article>
        {rest.length > 0 ? (
          <ul className={styles.rest}>
            {rest.map((item) => (
              <li key={item.slug}>
                <p className={kit.label}>
                  {labelFor(RESEARCH_KINDS, item.kind)}
                  {item.hasDemo ? ', with something to try' : ''}
                </p>
                <h3 className={`${kit.h4} ${kit.name}`}>
                  <Link href={researchHref(item)}>{item.title}</Link>
                </h3>
                {said(item) ? <p className={kit.small}>{said(item)}</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </PageSection>
  )
}

export type Capability = { label: string; skills: string[]; usedIn: { title: string; href: string }[] }

/** Each area with the projects whose records name its skills: the link is the evidence. */
export function capabilitiesOf(groups: { value: string; label: string; skills: PublicSkill[] }[], projects: PublicHomeProject[]): Capability[] {
  const built = projects.filter((project) => project.stage !== 'proposed')
  return groups
    .filter((group) => group.value !== 'more')
    .map((group) => {
      const own = new Set(group.skills.map((skill) => skill.slug))
      const usedIn = built
        .map((project) => ({ project, shared: [...project.skills, ...project.stack].filter((skill) => own.has(skill.slug)).length }))
        .filter(({ shared }) => shared > 0)
        .sort((a, b) => b.shared - a.shared)
        .slice(0, 3)
        .map(({ project }) => ({ title: project.title, href: `/projects/${project.slug}` }))
      return { label: group.label, skills: group.skills.map((skill) => skill.name), usedIn }
    })
}

export function Capabilities({ areas }: { areas: Capability[] }) {
  return (
    <PageSection id="capabilities" title="Technical capabilities" ground="white" more={{ label: 'Each skill with its evidence', href: '/skills' }}>
      <table className={kit.table}>
        <caption className={kit.srOnly}>Areas of work, the skills in each, and the projects that use them</caption>
        <thead>
          <tr>
            <th scope="col">Area</th>
            <th scope="col">Skills</th>
            <th scope="col">Used in</th>
          </tr>
        </thead>
        <tbody>
          {areas.map((area) => (
            <tr key={area.label}>
              <th scope="row">{area.label}</th>
              <td data-column="Skills">{area.skills.join(', ')}</td>
              <td data-column="Used in" className={styles.usedIn}>
                {area.usedIn.map((project, index) => (
                  <span key={project.href}>
                    <Link href={project.href}>{project.title}</Link>
                    {index < area.usedIn.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageSection>
  )
}

export function Experience({ roles, heading, note }: { roles: PublicExperience[]; heading: string | null; note: string | null }) {
  return (
    <PageSection id="experience" title={heading ?? 'Experience'} lede={note} more={{ label: 'All roles', href: '/experience' }}>
      <ol className={styles.roles}>
        {roles.map((role) => (
          <li key={role.slug ?? role.role}>
            <p className={kit.small}>{role.period ? formatPeriod(role.period) : null}</p>
            <div>
              <h3 className={`${kit.h4} ${kit.name}`}>
                {role.slug ? <Link href={`/experience/${role.slug}`}>{role.role}</Link> : role.role}
                {role.organization ? `, ${role.organization.name}` : ''}
              </h3>
              {role.summary ? <p className={`${kit.small} ${kit.quiet}`}>{role.summary}</p> : null}
            </div>
            <p className={`${kit.small} ${kit.quiet}`}>{labelFor(WORK_MODES, role.mode)}</p>
          </li>
        ))}
      </ol>
    </PageSection>
  )
}

export function Study({ studies, programmes }: { studies: PublicStudy[]; programmes: PublicProgram[] }) {
  return (
    <PageSection id="education" title="Education and credentials" ground="white" more={{ label: 'All certificates', href: '/credentials' }}>
      <div className={styles.study}>
        {studies.length > 0 ? (
          <div>
            <h3 className={styles.columnTitle}>Schools</h3>
            <ul className={styles.lines}>
              {studies.map((study) => (
                <li key={study.key}>
                  <p className={`${kit.h4} ${kit.name}`}>{study.href ? <Link href={study.href}>{study.title}</Link> : study.title}</p>
                  <p className={`${kit.small} ${kit.quiet}`}>{[study.institution, study.period ? formatPeriod(study.period) : null].filter(Boolean).join(', ')}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {programmes.length > 0 ? (
          <div>
            <h3 className={styles.columnTitle}>Professional programmes</h3>
            <ul className={styles.lines}>
              {programmesByCompletion(programmes).map((programme) => (
                <li key={programme.id}>
                  <p className={`${kit.h4} ${kit.name}`}>{programme.exhibit && programme.slug ? <Link href={`/credentials/${programme.slug}`}>{programme.title}</Link> : programme.title}</p>
                  <p className={`${kit.small} ${kit.quiet}`}>{[programme.period ? formatPeriod(programme.period) : null, programme.courses.length > 0 ? plural(programme.courses.length, 'course') : null].filter(Boolean).join(', ')}</p>
                  <p className={kit.small}>
                    {proofWords(programme)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </PageSection>
  )
}

export function Recent({ notes, publications }: { notes: PublicNoteCard[]; publications: PublicPublicationCard[] }) {
  const items = [
    ...publications.map((item) => ({ key: item.slug, href: researchHref(item), title: item.title, kind: labelFor(RESEARCH_KINDS, item.kind), words: said(item), date: item.publishedOn })),
    ...notes.map((note) => ({ key: note.slug, href: `/writing/${note.slug}`, title: note.title, kind: labelFor(NOTE_KINDS, note.kind), words: note.summary, date: note.publishedOn })),
  ]
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
    .slice(0, 4)
  if (items.length === 0) return null
  return (
    <PageSection id="recent" title="Technical notes and articles" more={{ label: 'More in Research', href: '/research#publications' }}>
      <ul className={styles.recent}>
        {items.map((item) => (
          <li key={item.key}>
            <p className={kit.label}>{[item.kind, item.date ? formatDate(item.date) : null].filter(Boolean).join(', ')}</p>
            <h3 className={`${kit.h4} ${kit.name}`}>
              <Link href={item.href}>{item.title}</Link>
            </h3>
            {item.words ? <p className={`${kit.small} ${kit.quiet}`}>{item.words}</p> : null}
          </li>
        ))}
      </ul>
    </PageSection>
  )
}

export function Contact({ heading, contact, profiles }: { heading: string | null; contact: PublicContact; profiles: PublicProfileLink[] }) {
  return (
    <section className={`${kit.section} ${styles.contact}`} data-surface="ink" aria-labelledby="contact">
      <div className={`${kit.wrap} ${styles.contactGrid}`}>
        <div>
          <h2 className={kit.h2} id="contact">
            {heading ?? 'Contact'}
          </h2>
          <p>Write to me about a role, a project or a research question. I read every message myself.</p>
          <div className={kit.actions}>
            <Link className={kit.button} href="/contact">
              Write to me
            </Link>
            {contact.bookingUrl ? (
              <a className={kit.link} href={contact.bookingUrl} rel="noopener noreferrer">
                {contact.bookingLabel ?? 'Book a conversation'}
              </a>
            ) : null}
            {profiles.slice(0, 2).map((link) => (
              <a key={link.url} className={kit.link} href={link.url} rel="me noopener noreferrer">
                {link.network}
              </a>
            ))}
          </div>
        </div>
        {contact.openTo.length > 0 ? (
          <div>
            <h3 className={styles.columnTitle}>Open to</h3>
            <ul className={styles.openTo}>
              {contact.openTo.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
