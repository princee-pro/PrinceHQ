import type { ReactNode } from 'react'

import { DepthGauge, type FrameWing, gaugeLabel, Main, SiteFooter, SiteHeader } from '@/components/strata/Frame'
import type { Climate } from '@/content/climate'
import { getContactPublic, getProfiles, getSiteSettings } from '@/server/public-data'

import styles from './frame.module.css'

export const FALLBACK_SITE_NAME = 'PrinceHQ'

/**
 * Every public page inside the Strata II frame (P2-04 section 2): the depth
 * gauge, the header with the current wing, the page, and the footer. A
 * gallery passes its climate; a paper page passes tone="paper". The header
 * takes the page's light; the footer is always the museum's.
 */
export async function PageFrame({
  wing,
  page,
  climate,
  tone,
  children,
}: {
  wing: FrameWing
  /** The exhibit's or entry's own name, when the page is inside a wing. */
  page?: string
  climate?: Climate
  tone?: 'paper'
  children: ReactNode
}) {
  const [settings, profiles, contact] = await Promise.all([getSiteSettings(), getProfiles(), getContactPublic()])
  const ownerName = settings?.ownerName ?? settings?.siteName ?? FALLBACK_SITE_NAME
  // The header carries no profile links any more (as drawn): profiles placed
  // in the header are listed in the footer with the footer's own.
  const footerProfiles = profiles.filter(
    (profile) => profile.placements.includes('footer') || profile.placements.includes('header'),
  )

  return (
    <div className={styles.page} data-climate={climate} data-tone={tone}>
      <DepthGauge label={gaugeLabel(wing, page)} />
      <SiteHeader ownerName={ownerName} current={wing} />
      <Main>{children}</Main>
      <SiteFooter
        ownerName={ownerName}
        footerNote={settings?.footerNote ?? null}
        profiles={footerProfiles}
        timezoneLabel={contact.timezoneLabel}
        year={new Date().getUTCFullYear()}
      />
    </div>
  )
}
