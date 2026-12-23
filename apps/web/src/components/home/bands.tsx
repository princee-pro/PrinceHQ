import Link from 'next/link'
import type { ReactNode } from 'react'

import { constraints, constraintsTitle, overview } from '@/exhibits/axiis-architecture/data'
import { pipeline, STAGE_STATUS, stages } from '@/exhibits/fxil-pipeline/data'
import { formatPeriod, numberInWords, plainList, siteNameOf } from '@/content/format'
import { CONTACT_HREF } from '@/content/navigation'
import type {
  PublicExperience,
  PublicHome,
  PublicHomeProject,
  PublicProfileLink,
  PublicProgram,
  PublicStudy,
} from '@/server/public-data'

import styles from './home.module.css'

// The Studio II homepage bands (S2 part B, docs/design/reference/home.html).
// Every owner fact comes from the content model; the fixed words here are
// the interface's own (section names, button labels).

const projectPath = (project: PublicHomeProject) => `/projects/${project.slug}`

type Fact = { term: string; detail: string }

/** Role, main stack and state: the facts a band lists (DESIGN.md §3.1). */
function factsOf(project: PublicHomeProject): Fact[] {
  const facts: Fact[] = []
  if (project.role) facts.push({ term: 'Role', detail: project.role })
  if (project.stack.length > 0) facts.push({ term: 'Built with', detail: project.stack.map((skill) => skill.name).join(', ') })
  if (project.stateNote) facts.push({ term: 'State', detail: project.stateNote })
  return facts
}

function Facts({ facts }: { facts: Fact[] }) {
  if (facts.length === 0) return null
  return (
    <dl className={styles.facts}>
      {facts.map((fact) => (
        <div key={fact.term} className={styles.fact}>
          <dt>{fact.term}</dt>
          <dd>{fact.detail}</dd>
        </div>
      ))}
    </dl>
  )
}

/** 2. "On my desk now": three projects, each a link to its page. */
export function Desk({ projects }: { projects: PublicHomeProject[] }) {
  return (
    <section className={styles.now} aria-labelledby="desk-title">
      <div className={`${styles.wrap} ${styles.nowGrid}`}>
        <h2 className={styles.nowLabel} id="desk-title">
          On my desk now
        </h2>
        {projects.map((project) => (
          <Link key={project.slug} className={styles.nowItem} href={projectPath(project)}>
            <h3>{project.title}</h3>
            {project.tagline ? <p>{project.tagline}</p> : null}
            {project.stateNote ? <span className={styles.state}>{project.stateNote}</span> : null}
          </Link>
        ))}
      </div>
    </section>
  )
}

/** 3. The AXIIS band: the thesis and its refusals, beside a line drawing of the system. */
export function AxiisBand({ project }: { project: PublicHomeProject }) {
  return (
    <section className={styles.axiis} id="axiis" aria-labelledby="axiis-title">
      <div className={`${styles.wrap} ${styles.axiisGrid}`}>
        <div data-reveal="">
          <p className={styles.kicker}>Flagship system</p>
          <h2 className={styles.h2} id="axiis-title">
            {project.headline ?? project.title}
          </h2>
          {project.summary ? <p className={styles.lede}>{project.summary}</p> : null}
          <Facts facts={factsOf(project)} />
          <div className={styles.refusals}>
            <h3>{constraintsTitle}</h3>
            <ul>
              {constraints.map((constraint) => (
                <li key={constraint}>{constraint}</li>
              ))}
            </ul>
          </div>
          <Link className={styles.textlink} href={projectPath(project)}>
            Explore the architecture
          </Link>
        </div>
        <figure className={styles.arch} data-reveal="">
          <figcaption className={styles.archCap}>
            <span>{overview.caption}</span> <span>{overview.label}</span>
          </figcaption>
          {overview.rows.map((row) =>
            row.kind === 'gate' ? (
              <div key={row.name} className={styles.gate}>
                <b>{row.name}</b> <span>{row.detail}</span>
              </div>
            ) : (
              <div key={row.name} className={styles.layer} data-tone={row.tone}>
                <b>{row.name}</b>
                <ul>
                  {row.modules.map((module) => (
                    <li key={module.node}>
                      {module.name} <small>{module.detail}</small>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
          <p className={styles.archNote}>{overview.note}</p>
        </figure>
      </div>
    </section>
  )
}

/** 4. The FXIL band: a full-width headline, then the stage rail beside the thesis. */
export function FxilBand({ project }: { project: PublicHomeProject }) {
  return (
    <section className={styles.fxil} id="fxil" aria-labelledby="fxil-title">
      <div className={styles.wrap}>
        <p className={styles.kicker}>Research system</p>
        <h2 className={`${styles.h2} ${styles.fxilTitle}`} id="fxil-title">
          {project.headline ?? project.title}
        </h2>
        <div className={styles.fxilGrid}>
          <div data-reveal="">
            <p className={styles.kicker} id="fxil-rail">
              {pipeline.railLabel}
            </p>
            <ol className={styles.stages} aria-labelledby="fxil-rail">
              {stages.map((stage) => {
                const status = STAGE_STATUS[stage.status]
                return (
                  <li key={stage.code} data-tone={status.tone}>
                    <span className={styles.letter}>{stage.code}</span>{' '}
                    <span className={styles.stageName}>
                      {stage.name} <small>{stage.subtitle}</small>
                    </span>{' '}
                    <span className={styles.stageStatus}>{status.label}</span>
                  </li>
                )
              })}
            </ol>
          </div>
          <div data-reveal="">
            {project.summary ? <p className={`${styles.lede} ${styles.fxilLede}`}>{project.summary}</p> : null}
            <Facts facts={factsOf(project)} />
            <p className={styles.rule}>{pipeline.rule}</p>
            <Link className={styles.textlink} href={projectPath(project)}>
              Read the research method
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/** "Example Lab, Next.js and Supabase": the organisations, then the stack in plain words. */
function benchLine(project: PublicHomeProject): string | null {
  const parts = [...project.organizations.map((organization) => organization.name)]
  if (project.stack.length > 0) parts.push(plainList(project.stack.map((skill) => skill.name)))
  return parts.length > 0 ? parts.join(', ') : null
}

/** 5. "Also on the bench": an editorial index of rows on paper, not cards. */
export function Bench({ bench, projects }: { bench: PublicHome['bench']; projects: PublicHomeProject[] }) {
  return (
    <section className={styles.bench} id="bench" aria-labelledby="bench-title" data-surface="paper">
      <div className={styles.wrap}>
        <div className={styles.benchHead}>
          <div>
            <p className={styles.kicker}>Also on the bench</p>
            <h2 className={styles.h2} id="bench-title">
              {bench.heading ?? 'Other projects'}
            </h2>
          </div>
          {bench.lede ? <p className={styles.lede}>{bench.lede}</p> : null}
        </div>
        {projects.map((project) => {
          const line = benchLine(project)
          const source = project.links.find((link) => link.kind === 'repository')
          return (
            <article key={project.slug} className={styles.row} data-reveal="">
              <h3>
                <Link href={projectPath(project)}>{project.title}</Link>
                {line ? <small> {line}</small> : null}
              </h3>
              <div className={styles.rowBody}>{project.summary ? <p>{project.summary}</p> : null}</div>
              <div className={styles.meta}>
                {project.stateNote ? <span>{project.stateNote}</span> : null}
                {source ? (
                  <a href={source.url} aria-label={`View the source of ${project.title}`}>
                    View the source
                  </a>
                ) : null}
              </div>
            </article>
          )
        })}
        <Link className={styles.textlink} href="/projects">
          See every project
        </Link>
      </div>
    </section>
  )
}

/** 6. "How I work" on linen: the method's steps on a ruled line. */
export function Method({ method }: { method: NonNullable<PublicHome['method']> }) {
  return (
    <section className={styles.method} aria-labelledby="method-title" data-surface="paper">
      <div className={styles.wrap}>
        <p className={styles.kicker}>How I work</p>
        <h2 className={`${styles.h2} ${styles.methodTitle}`} id="method-title">
          {method.heading}
        </h2>
        {method.lede ? <p className={`${styles.lede} ${styles.methodLede}`}>{method.lede}</p> : null}
        {method.steps.length > 0 ? (
          <ol className={styles.steps}>
            {method.steps.map((step) => (
              <li key={step.title}>
                <b>{step.title}</b> {step.detail ? <span>{step.detail}</span> : null}
              </li>
            ))}
          </ol>
        ) : null}
        <Link className={styles.textlink} href="/colophon">
          Read the decisions behind this site
        </Link>
      </div>
    </section>
  )
}

function Entry({ title, href, detail }: { title: string; href?: string | null; detail: ReactNode }) {
  return (
    <div className={styles.entry}>
      <b>{href ? <Link href={href}>{title}</Link> : title}</b> {detail ? <span>{detail}</span> : null}
    </div>
  )
}

/** 7. The record on dark: education, experience and credentials in three ruled columns. */
export function RecordBand({
  education,
  experience,
  programmes,
  note,
}: {
  education: PublicStudy[]
  experience: PublicExperience[]
  programmes: PublicProgram[]
  note: string | null
}) {
  return (
    <section className={styles.record} id="record" aria-labelledby="record-title">
      <div className={styles.wrap}>
        <p className={styles.kicker}>Record</p>
        <h2 className={styles.h2} id="record-title">
          Experience, education and credentials.
        </h2>
        <div className={styles.recordCols}>
          {experience.length > 0 ? (
            <div className={styles.recordCol}>
              <h3>Experience</h3>
              {experience.map((entry) => (
                <Entry
                  key={entry.slug ?? entry.role}
                  title={entry.organization?.name ?? entry.role}
                  href={entry.slug ? `/record/${entry.slug}` : null}
                  detail={[entry.organization ? entry.role : null, entry.period ? formatPeriod(entry.period) : null].filter(Boolean).join('. ')}
                />
              ))}
            </div>
          ) : null}
          {education.length > 0 ? (
            <div className={styles.recordCol}>
              <h3>Education</h3>
              {education.map((entry) => (
                <Entry
                  key={entry.key}
                  title={entry.title}
                  href={entry.href}
                  detail={[entry.institution, entry.period ? formatPeriod(entry.period) : null].filter(Boolean).join('. ')}
                />
              ))}
            </div>
          ) : null}
          {programmes.length > 0 ? (
            <div className={styles.recordCol}>
              <h3>Credentials</h3>
              {programmes.map((programme) => {
                const site = programme.verificationUrl ? siteNameOf(programme.verificationUrl) : null
                return (
                  <Entry
                    key={programme.id}
                    title={programme.title}
                    href={programme.exhibit && programme.slug ? `/archive/${programme.slug}` : null}
                    detail={
                      <>
                        {programme.courses.length > 0 ? `Programme and its ${numberInWords(programme.courses.length)} courses` : (programme.issuer?.name ?? 'Programme')}
                        {programme.verificationUrl ? (
                          <>
                            ,{' '}
                            <a href={programme.verificationUrl} aria-label={`${site ? `verify on ${site}` : 'verify'}: ${programme.title}`}>
                              {site ? `verify on ${site}` : 'verify'}
                            </a>
                          </>
                        ) : null}
                      </>
                    }
                  />
                )
              })}
            </div>
          ) : null}
        </div>
        {note ? <p className={styles.recordNote}>{note}</p> : null}
        <Link className={styles.textlink} href="/record">
          Read the full record
        </Link>
      </div>
    </section>
  )
}

/**
 * 8. Contact on paper: a large statement and three plain actions. The email
 * address and the WhatsApp number stay behind the existing POST forms, so no
 * GET response carries them (P2-01 section 10).
 */
export function ContactBand({
  heading,
  channels,
  bookingUrl,
  bookingLabel,
  profiles,
}: {
  heading: string | null
  channels: { email: boolean; whatsapp: boolean }
  bookingUrl: string | null
  bookingLabel: string | null
  profiles: PublicProfileLink[]
}) {
  const actions: { key: string; node: (className: string) => ReactNode }[] = []
  if (channels.email)
    actions.push({
      key: 'email',
      node: (className) => (
        <form method="post" action="/correspondence/email">
          <button className={className} type="submit">
            Email me
          </button>
        </form>
      ),
    })
  if (channels.whatsapp)
    actions.push({
      key: 'whatsapp',
      node: (className) => (
        <form method="post" action="/correspondence/whatsapp">
          <button className={className} type="submit">
            Message me on WhatsApp
          </button>
        </form>
      ),
    })
  if (bookingUrl)
    actions.push({
      key: 'booking',
      node: (className) => (
        <a className={className} href={bookingUrl} rel="noopener noreferrer">
          {bookingLabel ?? 'Book a call'}
        </a>
      ),
    })
  if (actions.length === 0)
    actions.push({
      key: 'write',
      node: (className) => (
        <Link className={className} href={CONTACT_HREF}>
          Write to me
        </Link>
      ),
    })
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title" data-surface="paper">
      <div className={styles.wrap}>
        {heading ? <p className={styles.kicker}>Contact</p> : null}
        <h2 className={`${styles.h2} ${styles.contactTitle}`} id="contact-title">
          {heading ?? 'Contact'}
        </h2>
        <div className={`${styles.actions} ${styles.contactActions}`}>
          {actions.map((action, index) => (
            <div key={action.key} className={styles.action}>
              {action.node(`${styles.btn} ${index === 0 ? styles.solidInk : styles.lineInk}`)}
            </div>
          ))}
        </div>
        {profiles.length > 0 ? (
          <nav className={styles.socials} aria-label="Elsewhere">
            {profiles.map((profile) => (
              <a key={`${profile.network}-${profile.url}`} href={profile.url} rel="me noopener noreferrer">
                {profile.network}
              </a>
            ))}
          </nav>
        ) : null}
      </div>
    </section>
  )
}
