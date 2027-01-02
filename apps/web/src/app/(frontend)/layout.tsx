import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { PreviewBar, ReadingComfort, SearchPalette, SiteFooter, SkipLink } from '@/components/studio'
import { TourBar } from '@/components/tours/TourBar'
import { bandProject } from '@/content/home'
import { siteUrl } from '@/content/site-url'
import { getHome, getMenu, getPreviewSummary, getProfile, getProfiles, getSiteSettings, listHomeProjects } from '@/server/public-data'

import { FALLBACK_SITE_NAME } from './_components/frame'
import { PlexMono, PlexSans, PlexSerif } from './fonts'
import '@/styles/tokens.css'
import '@/styles/steps.css'
import './global.css'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const base = siteUrl()
  return {
    // Until it has an address the site asks not to be listed (ADR-0032).
    ...(base ? { metadataBase: new URL(base) } : { robots: { index: false } }),
    title: { default: settings?.siteName ?? FALLBACK_SITE_NAME, template: `%s · ${settings?.siteName ?? FALLBACK_SITE_NAME}` },
    description: settings?.description ?? undefined,
    // The PrinceHQ mark (P2-03), shared with the Control Room.
    icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' }, apple: '/apple-icon.png' },
  }
}

export const viewport: Viewport = { themeColor: '#0c0c0c' }

/**
 * The public frame's outer shell (S1). Every section renders its own header
 * and <main> through _components/frame.tsx. The motion level and the
 * effects the owner allows are written on <html> for the CSS and the
 * enhancement layer; a reduced-motion request always wins over them.
 */
export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [settings, profile, profiles, projects, home, preview, menu] = await Promise.all([getSiteSettings(), getProfile(), getProfiles(), listHomeProjects(), getHome(), getPreviewSummary(), getMenu()])
  const siteName = settings?.siteName ?? FALLBACK_SITE_NAME
  const ownerName = settings?.ownerName ?? profile?.name ?? siteName
  // The footer's source link: the PrinceHQ project's repository (S2).
  const source = bandProject(projects, 'princehq')?.links.find((link) => link.kind === 'repository') ?? null

  return (
    <html
      lang="en"
      className={`${PlexSans.variable} ${PlexMono.variable} ${PlexSerif.variable}`}
      data-motion={home.motion}
    >
      <head>
        {/* Before the first paint, so a visitor's own text size does not jump (ADR-0028).
            A few hundred bytes that read this browser's storage and set attributes. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/enhance/comfort-first.js" />
      </head>
      <body>
        <SkipLink />
        {children}
        <SiteFooter
          ownerName={ownerName}
          title={profile?.title ?? null}
          header={menu.navigation.header}
          more={menu.navigation.more}
          profiles={profiles.filter((link) => link.placements.includes('contact') || link.placements.includes('header')).slice(0, 6)}
          location={profile?.location ?? null}
          source={source ? { url: source.url, label: source.label } : null}
          links={menu.foot}
        />
        <SearchPalette />
        <ReadingComfort />
        <TourBar />
        {preview ? <PreviewBar summary={preview} /> : null}
        {/* The one enhancement module (DESIGN.md §5.1): external, so the CSP stays
            script-src 'self'. A module script is deferred by definition; `defer`
            states it. Every feature works without it. */}
        <script type="module" src="/enhance/index.js" defer />
      </body>
    </html>
  )
}
