import Link from 'next/link'

import type { PublicCapability } from '@/server/public-data'

import styles from './content.module.css'

/**
 * The capability map (S1 section 7): one editorial row per discipline, with
 * its public skills in words and links to the projects and credentials that
 * support it. Derived from published records; nothing typed in by hand.
 */
export function CapabilityMap({ capabilities }: { capabilities: PublicCapability[] }) {
  return (
    <ol className={styles.capabilities}>
      {capabilities.map((capability, index) => {
        const nameId = `capability-${capability.discipline}`
        return (
          <li key={capability.discipline} className={styles.capability}>
            <div>
              <h3 id={nameId} className={styles.capabilityName}>
                <span className={styles.ordinal} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {capability.label}
              </h3>
              {capability.skills.length > 0 ? <p className={styles.skills}>{capability.skills.join(', ')}</p> : null}
            </div>
            <Support title="Projects" links={capability.projects} />
            <Support title="Credentials" links={capability.credentials} />
          </li>
        )
      })}
    </ol>
  )
}

function Support({ title, links }: { title: string; links: { title: string; href: string }[] }) {
  if (links.length === 0) return <div aria-hidden="true" />
  return (
    <div className={styles.support}>
      <p className={styles.supportTitle}>{title}</p>
      <ul>
        {links.map((link) => (
          <li key={`${link.href}-${link.title}`}>
            <Link href={link.href}>{link.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
