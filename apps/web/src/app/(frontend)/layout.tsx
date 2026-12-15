import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { ProfileLinks } from '@/components/museum'
import { FOOTER_WINGS, HEADER_WINGS, wing } from '@/content/wings'
import { getContactPublic, getProfiles, getSiteSettings } from '@/server/public-data'

import { GeistMono, GeistSans, NewsreaderItalic } from './fonts'
import '@/styles/tokens.css'
import './global.css'
import styles from './layout.module.css'

const FALLBACK_SITE_NAME = 'PrinceHQ'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: { default: settings?.siteName ?? FALLBACK_SITE_NAME, template: `%s · ${settings?.siteName ?? FALLBACK_SITE_NAME}` },
    description: settings?.description ?? undefined,
    // The PrinceHQ mark (P2-03), shared with the Control Room.
    icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [settings, profiles, contact] = await Promise.all([getSiteSettings(), getProfiles(), getContactPublic()])
  const siteName = settings?.siteName ?? FALLBACK_SITE_NAME
  const ownerName = settings?.ownerName ?? siteName
  const year = new Date().getUTCFullYear()

  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${NewsreaderItalic.variable}`}>
      <body>
        <a className={styles.skipLink} href="#main">
          Skip to content
        </a>
        <header className={styles.header}>
          <Link className={styles.siteName} href="/">
            {siteName}
          </Link>
          <nav aria-label="Wings" className={styles.navWrap}>
            <ul className={styles.nav}>
              {HEADER_WINGS.map((key) => (
                <li key={key}>
                  <Link href={wing(key).path}>{wing(key).nav}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <ProfileLinks
            label="Profiles"
            links={profiles.filter((profile) => profile.placements.includes('header'))}
          />
        </header>
        <main id="main" className={styles.main}>
          {children}
        </main>
        <footer className={styles.footer}>
          <div className={styles.footerRow}>
            <p>
              © {year} {ownerName}. All rights reserved.
              {contact.timezoneLabel ? <span className={styles.timezone}>{contact.timezoneLabel}</span> : null}
            </p>
            <nav aria-label="More rooms">
              <ul className={styles.nav}>
                {FOOTER_WINGS.map((key) => (
                  <li key={key}>
                    <Link href={wing(key).path}>{wing(key).nav}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className={styles.footerRow}>
            <ProfileLinks
              label="Profiles"
              links={profiles.filter((profile) => profile.placements.includes('footer'))}
            />
            {settings?.footerNote ? <p>{settings.footerNote}</p> : null}
          </div>
        </footer>
      </body>
    </html>
  )
}
