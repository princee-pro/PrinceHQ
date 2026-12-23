import localFont from 'next/font/local'

export { GeistSans } from 'geist/font/sans'

// Self-hosted through next/font (ADR-0007 §4): no third-party font requests.
// DESIGN.md §7: only Geist 400 and 600 are preloaded. Geist Sans is one
// variable file that carries both weights, so it is the only preload; Geist
// Mono and Newsreader load when a page first uses them.

// The geist package's own GeistMono declaration, with preloading turned off.
export const GeistMono = localFont({
  src: '../../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2',
  variable: '--font-geist-mono',
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'SFMono-Regular', 'Roboto Mono', 'Menlo', 'Monaco', 'Liberation Mono', 'DejaVu Sans Mono', 'Courier New', 'monospace'],
  weight: '100 900',
  preload: false,
})

export const NewsreaderItalic = localFont({
  src: [
    {
      path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-italic.woff2',
      weight: '400',
      style: 'italic',
    },
  ],
  variable: '--font-newsreader',
  display: 'swap',
  preload: false,
})

// Studio II (S2): Newsreader for ledes and long text, upright 400. The
// installed package ships static files without the optical-size axis the
// reference asks for (a variable package would be a new dependency).
export const NewsreaderText = localFont({
  src: [
    {
      path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-italic.woff2',
      weight: '400',
      style: 'italic',
    },
  ],
  variable: '--font-newsreader-text',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  preload: false,
})
