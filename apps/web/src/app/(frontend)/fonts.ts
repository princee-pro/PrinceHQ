import localFont from 'next/font/local'

// Self-hosted through next/font (ADR-0007 §4): no third-party font requests.
// The public site speaks IBM Plex (ADR-0050): the sans for everything, one
// variable file of 49 KB; the serif only for long reading, the mono for code,
// both loaded when a page first uses them. While they load, a system face
// stands in with their measurements (global.css).

export const PlexSans = localFont({
  src: '../../../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2',
  variable: '--font-plex-sans',
  weight: '100 700',
  adjustFontFallback: false,
  fallback: ['Plex Sans Stand-in'],
})

export const PlexSerif = localFont({
  src: [
    { path: '../../../node_modules/@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../../node_modules/@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: '../../../node_modules/@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex-serif',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Plex Serif Stand-in', 'Georgia', 'serif'],
  preload: false,
})

export const PlexMono = localFont({
  src: '../../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  variable: '--font-plex-mono',
  weight: '400',
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
  preload: false,
})

// ---------------------------------------------------------------------------
// The Control Room keeps the faces it was built with.

export const MonaSans = localFont({
  src: '../../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2',
  variable: '--font-mona-sans',
  weight: '200 900',
  adjustFontFallback: false,
  fallback: ['Mona Stand-in', 'Mona Stand-in Android'],
})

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
