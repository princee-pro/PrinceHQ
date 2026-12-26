import 'server-only'

import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'
import type { ReactNode } from 'react'

import { aboutOpening, compareOpening, contactOpening, credentialsOpening, cvOpening, exhibitsOpening, researchOpening, writingOpening, wordsOpening } from '@/components/openings'
import openings from '@/components/openings/openings.module.css'
import { ProjectFigure } from '@/components/projects/ProjectFigure'
import projects from '@/components/projects/projects.module.css'
import type { ProjectFigureKey } from '@/content/project-figures'
import { clipped } from '@/content/share'

// The card a link shows where it is shared (ADR-0032): the page's title, one
// sentence, and the drawing that belongs to it. Rendered here from the same
// drawings as the page, so a card is never out of step and nobody has to
// make one.

export const CARD = { width: 1200, height: 630 }
const INK = '#0b0c0c'
const PAPER = '#ece8e1'
const STONE = '#a29c92'
const BRASS = '#c9a46a'
const LINE = '#343432'

export type Card = { title: string; summary: string | null; kind: string | null; owner: string; address: string; path: string; figure: ProjectFigureKey | null }

/** The drawing's classes with their colours, because the picture has no page around it. */
const css = (() => {
  const rule = (names: (string | undefined)[], style: string) => `${names.flatMap((name) => (name ? [`.${name}`] : [])).join(',')}{${style}}`
  const stroke = 'fill:none;stroke-linecap:round;stroke-linejoin:round;'
  return [
    rule([projects.line, projects.dashInk], `${stroke}stroke:${PAPER};stroke-width:1.5`),
    rule([projects.soft, projects.dash], `${stroke}stroke:${PAPER};stroke-opacity:.42;stroke-width:1.5`),
    rule([projects.dash, projects.dashInk], 'stroke-dasharray:4 5'),
    rule([projects.mark], `${stroke}stroke:${BRASS};stroke-width:2.5`),
    rule([projects.fill], `fill:${BRASS}`),
    rule([projects.ink], `fill:${PAPER}`),
    rule([projects.softFill], `fill:${PAPER};fill-opacity:.22`),
    rule([openings.line], `${stroke}stroke:${PAPER};stroke-opacity:.5`),
    rule([openings.faint], `${stroke}stroke:${PAPER};stroke-opacity:.24`),
    rule([openings.dashed], `${stroke}stroke:${PAPER};stroke-dasharray:3 6;stroke-opacity:.5`),
    rule([openings.mark], `${stroke}stroke:${BRASS};stroke-width:2`),
    rule([openings.dot, openings.dotInk, openings.fillInk], `fill:${PAPER};fill-opacity:.6`),
    rule([openings.fillFaint], `fill:${PAPER};fill-opacity:.2`),
    rule([openings.dotMark, openings.fillMark], `fill:${BRASS}`),
    rule([openings.year], `fill:${STONE};font-size:13px`),
    rule([openings.knockout], `fill:${INK}`),
  ].join('')
})()

const BY_PLACE: [string, () => { drawing: ReactNode }][] = [
  ['/projects', compareOpening],
  ['/research', researchOpening],
  ['/writing', writingOpening],
  ['/credentials', credentialsOpening],
  ['/education', credentialsOpening],
  ['/exhibits', exhibitsOpening],
  ['/contact', contactOpening],
  ['/words', wordsOpening],
  ['/cv', cvOpening],
]

async function drawingOf(card: Card): Promise<string> {
  // The server renderer is not for React components; a route may use it, loaded here.
  const { renderToStaticMarkup } = await import('react-dom/server')
  const drawing = card.figure ? <ProjectFigure figure={card.figure} bare /> : (BY_PLACE.find(([place]) => card.path.startsWith(place))?.[1] ?? aboutOpening)().drawing
  const [w, h] = card.figure ? [320, 200] : [800, 520]
  const markup = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={w * 2} height={h * 2} viewBox={`0 0 ${w} ${h}`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {drawing}
    </svg>,
  )
  return `data:image/svg+xml;base64,${Buffer.from(markup).toString('base64')}`
}

const FONTS = path.join(process.cwd(), 'node_modules/@fontsource')
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 600 }[]> | null = null
const loadFonts = () =>
  (fonts ??= Promise.all(
    [
      { name: 'Geist', file: 'geist-sans/files/geist-sans-latin-600-normal.woff', weight: 600 as const },
      { name: 'Geist', file: 'geist-sans/files/geist-sans-latin-400-normal.woff', weight: 400 as const },
      { name: 'Newsreader', file: 'newsreader/files/newsreader-latin-400-normal.woff', weight: 400 as const },
    ].map(async ({ name, file, weight }) => ({ name, weight, data: await readFile(path.join(FONTS, file)) })),
  ).catch((error: unknown) => {
    fonts = null
    throw error
  }))

export async function renderCard(card: Card): Promise<Response> {
  const title = clipped(card.title, 90)
  const size = title.length > 44 ? 52 : title.length > 30 ? 62 : 78
  const [drawing, loaded] = await Promise.all([drawingOf(card), loadFonts()])
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: INK, color: PAPER, fontFamily: 'Geist' }}>
        <div style={{ position: 'absolute', top: card.figure ? 120 : 56, right: card.figure ? 56 : -56, display: 'flex', opacity: 0.95 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={drawing} width={card.figure ? 500 : 640} height={card.figure ? 313 : 416} alt="" />
        </div>
        <div style={{ display: 'flex', padding: '52px 64px 0', fontSize: 28, fontWeight: 600 }}>{card.owner}</div>
        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center', width: 620, paddingLeft: 64 }}>
          {card.kind ? <div style={{ display: 'flex', marginBottom: 18, fontSize: 24, color: BRASS }}>{card.kind}</div> : null}
          <div style={{ display: 'flex', fontSize: size, fontWeight: 600, lineHeight: 1.04, letterSpacing: '-0.035em' }}>{title}</div>
          {card.summary ? <div style={{ display: 'flex', marginTop: 24, fontFamily: 'Newsreader', fontSize: 29, lineHeight: 1.36, color: '#d5d0c6' }}>{clipped(card.summary, 130)}</div> : null}
        </div>
        <div style={{ display: 'flex', margin: '0 64px', padding: '22px 0 34px', borderTop: `1px solid ${LINE}`, fontSize: 24, color: STONE }}>{card.address}</div>
      </div>
    ),
    { ...CARD, fonts: loaded.map((font) => ({ ...font, style: 'normal' as const })), headers: { 'Cache-Control': 'public, max-age=300' } },
  )
}
