import type { ReactNode } from 'react'

import { type Crumb, Facts, kit, PageHead, Rail, type RailGroup, Status } from '@/components/kit'
import type { PublicProject, PublicRoomCard } from '@/server/public-data'

import styles from './project.module.css'

const techOf = (project: PublicProject): string | null => project.madeWith ?? (project.stack.length > 0 ? project.stack.map((skill) => skill.name).join(', ') : null)

/** What a visitor asks first about a project: how far it is, what he did, what it is made of, what can be opened. */
export function projectFacts(project: PublicProject): { label: string; value: ReactNode }[] {
  const tech = techOf(project)
  return [
    { label: 'Status', value: <Status stage={project.stage} note={project.stateNote} /> },
    ...(project.role ? [{ label: 'My role', value: project.role }] : []),
    ...(tech ? [{ label: project.stage === 'proposed' ? 'Planned with' : 'Built with', value: tech }] : []),
    ...(project.organizations.length > 0 ? [{ label: 'For', value: project.organizations.map((organization) => organization.name).join(', ') }] : []),
    ...(project.links.length > 0
      ? [
          {
            label: 'Open',
            value: project.links.map((link, index) => (
              <span key={link.url}>
                {index > 0 ? ', ' : ''}
                <a href={link.url} rel="noopener noreferrer">
                  {link.label}
                </a>
              </span>
            )),
          },
        ]
      : []),
  ]
}

/**
 * Every page of a project (ADR-0050): a short head, the project's own pages
 * and the parts of this one beside the text, and the text itself. One list
 * to find your way, and nothing that follows you down the page but it.
 */
export function ProjectShell({ project, rooms, current, trail, title, lede, facts, parts, children }: { project: PublicProject; rooms: PublicRoomCard[]; current: string | null; trail: Crumb[]; title: string; lede: string | null; facts: { label: string; value: ReactNode }[]; parts: { id: string; label: string }[]; children: ReactNode }) {
  const home = `/projects/${project.slug}`
  const pages: RailGroup = {
    title: project.title,
    links: rooms.length > 0 ? [{ label: 'Overview', href: home, current: current === null }, ...rooms.map((room) => ({ label: room.label, href: `${home}/${room.slug}`, current: room.slug === current }))] : [],
  }
  const onThisPage: RailGroup = { title: 'On this page', links: parts.map((part) => ({ label: part.label, href: `#${part.id}` })) }
  const groups = [pages, onThisPage].filter((group) => group.links.length > 1)
  return (
    <article>
      <PageHead trail={trail} title={title} lede={lede}>
        {facts.length > 0 ? (
          <div className={styles.facts}>
            <Facts facts={facts} />
          </div>
        ) : null}
      </PageHead>
      <div className={styles.body} data-surface="white">
        <div className={`${kit.wrap} ${groups.length > 0 ? kit.withRail : ''}`}>
          {groups.length > 0 ? <Rail label={`Pages of ${project.title}`} groups={groups} open={rooms.length > 0 ? `${project.title}: all pages` : 'On this page'} /> : null}
          <div className={`${kit.main} ${styles.main}`}>{children}</div>
        </div>
      </div>
    </article>
  )
}

export { styles as projectStyles }
