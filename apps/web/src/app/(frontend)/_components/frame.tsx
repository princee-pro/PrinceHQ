import type { ReactNode } from 'react'

import { SiteHeader } from '@/components/studio'
import type { NavSection } from '@/content/navigation'
import { getMenu, getProfile, getProfiles, getSiteSettings } from '@/server/public-data'

import styles from '../layout.module.css'

export const FALLBACK_SITE_NAME = 'PrinceHQ'

/**
 * The header and the <main> landmark of every public page (S1 section 2).
 * Each section of the site renders it from its own layout.tsx, so the
 * server knows the visitor's place and marks it with aria-current: the root
 * layout cannot know the path without making every page dynamic.
 *
 * `bleed` gives the page the full width; otherwise <main> is the centred
 * container of the pages that are one form or one document.
 */
export async function Frame({ section, bleed = false, children }: { section: NavSection | null; bleed?: boolean; children: ReactNode }) {
  const [profiles, menu, settings, profile] = await Promise.all([getProfiles(), getMenu(), getSiteSettings(), getProfile()])
  return (
    <>
      <SiteHeader section={section} menu={menu} owner={settings?.ownerName ?? profile?.name ?? null} profiles={profiles.filter((profile) => profile.placements.includes('header'))} />
      <main id="main" tabIndex={-1} className={bleed ? styles.bleed : styles.main} data-place={section ?? undefined}>
        {children}
      </main>
    </>
  )
}
