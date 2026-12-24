import localFont from 'next/font/local'

// Self-hosted through next/font (ADR-0007 §4): no third-party font requests.
// DESIGN.md §7: Geist Sans is one variable file with both weights. It and the
// upright Newsreader are preloaded; Geist Mono and the italic load when a page
// first uses them.

// The geist package's own declarations, with our measured stand-in for the
// sans (global.css) and no preloading for the mono.
export const GeistSans = localFont({
  src: '../../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2',
  variable: '--font-geist-sans',
  weight: '100 900',
  adjustFontFallback: false,
  fallback: ['Geist Stand-in', 'Geist Stand-in Android'],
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

// Studio II (S2): Newsreader for ledes and long text, upright 400. Italics use
// NewsreaderItalic through --font-serif-italic. It opens every page since
// ADR-0020, so it is preloaded; while it loads, a system serif stands in with
// the same measurements (global.css), so no line moves (ADR-0023).
export const NewsreaderText = localFont({
  src: [
    {
      path: '../../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
  ],
  variable: '--font-newsreader-text',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Newsreader Stand-in', 'Newsreader Stand-in Android', 'Georgia', 'serif'],
  preload: true,
})
