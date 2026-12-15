import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { getSiteSettings } from '@/server/public-data'

import { FALLBACK_SITE_NAME } from './_components/frame'
import { GeistMono, GeistSans, Newsreader } from './fonts'
import '@/styles/tokens.css'
import './global.css'
import styles from './layout.module.css'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: { default: settings?.siteName ?? FALLBACK_SITE_NAME, template: `%s · ${settings?.siteName ?? FALLBACK_SITE_NAME}` },
    description: settings?.description ?? undefined,
    // The PrinceHQ mark (P2-03), shared with the Control Room.
    icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  }
}

// Strata II (P2-04): each page draws its own frame (header, depth gauge,
// footer) through PageFrame, because only the page knows its wing and its
// climate. The layout keeps the document, the fonts and the skip link.
export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${Newsreader.variable}`}>
      <body>
        <a className={styles.skipLink} href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
