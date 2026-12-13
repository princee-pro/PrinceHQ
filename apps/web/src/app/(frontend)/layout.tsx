import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { getSiteSettings } from '@/server/public-data'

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
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings()
  const siteName = settings?.siteName ?? FALLBACK_SITE_NAME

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
          <nav aria-label="Main">
            <ul className={styles.nav}>
              <li>
                <Link href="/record">Record</Link>
              </li>
            </ul>
          </nav>
        </header>
        <main id="main" className={styles.main}>
          {children}
        </main>
        <footer className={styles.footer}>
          <span>{siteName}</span>
          {settings?.footerNote ? <span>{settings.footerNote}</span> : null}
        </footer>
      </body>
    </html>
  )
}
