import localFont from 'next/font/local'

export { GeistMono } from 'geist/font/mono'
export { GeistSans } from 'geist/font/sans'

// Self-hosted through next/font (ADR-0007 §4): no third-party font requests.
// Strata II (P2-04): upright 300 and 400 for display, italic 300 and 400.
// next/font needs literal paths.
export const Newsreader = localFont({
  src: [
    { path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-300-normal.woff2', weight: '300', style: 'normal' },
    { path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-300-italic.woff2', weight: '300', style: 'italic' },
    { path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-newsreader',
  display: 'swap',
})

/** The Control Room's import name (src/app/(payload)/layout.tsx); it sets only italic text. */
export const NewsreaderItalic = Newsreader
