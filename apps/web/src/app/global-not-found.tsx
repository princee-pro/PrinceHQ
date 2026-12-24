import type { Metadata } from 'next'

import { GeistSans, NewsreaderText } from './(frontend)/fonts'
import '@/styles/tokens.css'
import './(frontend)/global.css'
import styles from './global-not-found.module.css'

export const metadata: Metadata = {
  title: 'Not found · PrinceHQ',
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}

/**
 * Any address that matches no route. The app has two root layouts (public and
 * admin), so Next.js needs one complete document here. It reads no database
 * and works without JavaScript; plain links, so nothing is prefetched.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${GeistSans.variable} ${NewsreaderText.variable}`}>
      <body>
        <main className={styles.page}>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className={styles.brand} href="/">
            PrinceHQ
          </a>
          <div>
            <h1 className={styles.title}>Nothing is built at this address.</h1>
            <p className={styles.text}>The page may have moved, or the link may be mistyped.</p>
            <nav className={styles.links} aria-label="Where to go instead">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/">Go to the homepage</a>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/projects">See the projects</a>
              <a href="/search">Search everything</a>
            </nav>
          </div>
        </main>
      </body>
    </html>
  )
}
