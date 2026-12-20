import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { BackToTop, SearchPalette, SiteFooter, SkipLink } from '@/components/studio'
import { getContactPublic, getHome, getProfiles, getSiteSettings } from '@/server/public-data'

import { FALLBACK_SITE_NAME } from './_components/frame'
import { GeistMono, GeistSans, NewsreaderItalic } from './fonts'
import '@/styles/tokens.css'
import './global.css'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: { default: settings?.siteName ?? FALLBACK_SITE_NAME, template: `%s · ${settings?.siteName ?? FALLBACK_SITE_NAME}` },
    description: settings?.description ?? undefined,
    // The PrinceHQ mark (P2-03), shared with the Control Room.
    icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  }
}

/**
 * The public frame's outer shell (S1). Every section renders its own header
 * and <main> through _components/frame.tsx. The motion level and the
 * effects the owner allows are written on <html> for the CSS and the
 * enhancement layer; a reduced-motion request always wins over them.
 */
export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [settings, profiles, contact, home] = await Promise.all([
    getSiteSettings(),
    getProfiles(),
    getContactPublic(),
    getHome(),
  ])
  const siteName = settings?.siteName ?? FALLBACK_SITE_NAME
  const ownerName = settings?.ownerName ?? siteName
  const year = new Date().getUTCFullYear()

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${NewsreaderItalic.variable}`}
      data-motion={home.motion.level}
      data-effects={home.motion.effects.join(' ')}
    >
      <body>
        <SkipLink />
        {children}
        <SiteFooter
          siteName={siteName}
          ownerName={ownerName}
          year={year}
          timezoneLabel={contact.timezoneLabel}
          footerNote={settings?.footerNote ?? null}
          profiles={profiles.filter((profile) => profile.placements.includes('footer'))}
        />
        <BackToTop />
        <SearchPalette />
        {/* The one enhancement module (DESIGN.md §5.1): external, so the CSP stays
            script-src 'self'. A module script is deferred by definition; `defer`
            states it. Every feature works without it. */}
        <script type="module" src="/enhance/index.js" defer />
      </body>
    </html>
  )
}
