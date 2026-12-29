import 'server-only'

import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { clipped } from '@/content/share'

// The card a link shows where it is shared (ADR-0032): what kind of page it
// is, its title, one sentence, and whose it is. Words only, in the four
// colours and the typeface of the site (ADR-0050), so it can never promise
// more than the page holds.

export const CARD = { width: 1200, height: 630 }
const INK = '#0c0c0c'
const IVORY = '#f3f0e8'
const BEIGE = '#e6dfcf'
const QUIET = '#5b5a57'

export type Card = { title: string; summary: string | null; kind: string | null; owner: string; role: string | null; address: string }

const FONTS = path.join(process.cwd(), 'node_modules/@fontsource/ibm-plex-sans/files')
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 600 }[]> | null = null
const loadFonts = () =>
  (fonts ??= Promise.all(([400, 600] as const).map(async (weight) => ({ name: 'Plex', weight, data: await readFile(path.join(FONTS, `ibm-plex-sans-latin-${weight}-normal.woff`)) }))).catch((error: unknown) => {
    fonts = null
    throw error
  }))

export async function renderCard(card: Card): Promise<Response> {
  const title = clipped(card.title, 90)
  const size = title.length > 60 ? 56 : title.length > 36 ? 66 : 78
  const loaded = await loadFonts()
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: IVORY, color: INK, fontFamily: 'Plex' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: 88, padding: '0 72px', background: INK, color: IVORY, fontSize: 28, fontWeight: 600 }}>{card.owner}</div>
        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center', padding: '0 72px' }}>
          {card.kind ? <div style={{ display: 'flex', marginBottom: 16, fontSize: 28, color: QUIET }}>{card.kind}</div> : null}
          <div style={{ display: 'flex', maxWidth: 1000, fontSize: size, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{title}</div>
          {card.summary ? <div style={{ display: 'flex', maxWidth: 960, marginTop: 24, fontSize: 30, lineHeight: 1.4, color: '#2c2b2a' }}>{clipped(card.summary, 150)}</div> : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0 72px', padding: '22px 0 34px', borderTop: `2px solid ${BEIGE}`, fontSize: 24, color: QUIET }}>
          <div style={{ display: 'flex' }}>{card.role ?? ''}</div>
          <div style={{ display: 'flex' }}>{card.address}</div>
        </div>
      </div>
    ),
    { ...CARD, fonts: loaded.map((font) => ({ ...font, style: 'normal' as const })), headers: { 'Cache-Control': 'public, max-age=300' } },
  )
}
