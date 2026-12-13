import localFont from 'next/font/local'

export { GeistMono } from 'geist/font/mono'
export { GeistSans } from 'geist/font/sans'

// Self-hosted through next/font (ADR-0007 §4): no third-party font requests.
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
})
