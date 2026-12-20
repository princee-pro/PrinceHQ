import type { ReactNode } from 'react'

import { type CurrentPlace, SiteHeader } from '@/components/studio'
import type { NavSection } from '@/content/navigation'
import { getProfiles, getSiteSettings } from '@/server/public-data'

import styles from '../layout.module.css'

export const FALLBACK_SITE_NAME = 'PrinceHQ'

/**
 * The header and the <main> landmark of every public page (S1 section 2).
 * Each section of the site renders it from its own layout.tsx, so the
 * server knows the visitor's place and marks it with aria-current: the root
 * layout cannot know the path without making every page dynamic.
 *
 * `bleed` gives the page the full width (the homepage); otherwise <main> is
 * the centred container the inner pages were built for (unchanged until S2).
 */
export async function Frame({
  section,
  path,
  bleed = false,
  children,
}: {
  section: NavSection | null
  /** The path of the section's index page, e.g. /collections. */
  path: string | null
  bleed?: boolean
  children: ReactNode
}) {
  const [settings, profiles] = await Promise.all([getSiteSettings(), getProfiles()])
  const place: CurrentPlace = { section, path }
  return (
    <>
      <SiteHeader
        siteName={settings?.siteName ?? FALLBACK_SITE_NAME}
        place={place}
        profiles={profiles.filter((profile) => profile.placements.includes('header'))}
      />
      <main id="main" tabIndex={-1} className={bleed ? styles.bleed : styles.main}>
        {children}
      </main>
    </>
  )
}
