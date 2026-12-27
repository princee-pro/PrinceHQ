import type { ProjectFigureKey } from '@/content/project-figures'

import type { Palette } from './palette'
import { Scene, seeded, type Standing } from './scene'

// One object for each project: the idea it turns on, as a thing one could
// pick up (ADR-0049). The names are those of the field "Its drawing".

type Draw = (palette: Palette, standing: Standing) => Scene

/** PrinceHQ: the public floor above, open and lit; the private one below; one stair and one door between. */
const house: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing })
  s.floor(-30, -30, 330, 250).box({ x: 0, y: 0, w: 300, d: 220, h: 12 })
  for (const [x, y, w, d] of [[0, 0, 300, 8], [0, 0, 8, 220], [96, 8, 6, 120], [190, 8, 6, 120], [8, 122, 60, 6], [196, 122, 104, 6]]) s.box({ x, y, z: 12, w, d, h: 58, up: true })
  s.box({ x: 24, y: 30, z: 12, w: 46, d: 26, h: 16, m: 'brass', up: true }).box({ x: 120, y: 30, z: 12, w: 50, d: 22, h: 14, up: true }).box({ x: 214, y: 34, z: 12, w: 60, d: 30, h: 20, up: true })
  for (let i = 0; i < 8; i++) s.box({ x: 112 + i * 13, y: 150, z: 12, w: 13, d: 36, h: 8 + i * 7.2, m: i === 7 ? 'brass' : 'stone', up: true })
  const z = 128
  s.box({ x: 0, y: 0, z, w: 300, d: 220, h: 7, m: 'paper', up: true, keep: standing === 'building' })
  for (const [x, y] of [[10, 10], [284, 10], [10, 204], [284, 204], [146, 10], [146, 204]]) s.box({ x, y, z: z + 7, w: 5, d: 5, h: 58, m: 'paper', up: true })
  for (const [x, y, w, h] of [[40, 24, 60, 34], [180, 24, 70, 34]]) s.box({ x, y, z: z + 7, w, d: 4, h, m: 'brass', up: true, keep: true })
  s.box({ x: 60, y: 120, z: z + 7, w: 40, d: 40, h: 12, m: 'paper', up: true }).box({ x: 150, y: 100, z: z + 7, w: 70, d: 26, h: 18, m: 'paper', up: true })
  for (const [x, y] of [[0, 220], [300, 220], [300, 0]]) s.line([[x, y, 20], [x, y, 128]], { dashed: true })
  return s
}

/** RealMall: a cabinet of niches; one thing has just been taken. */
const cabinet: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing })
  const [W, H, D] = [300, 250, 56]
  s.floor(-40, -20, 360, 170).box({ x: 0, y: 0, w: W, d: D, h: 10 }).box({ x: 0, y: 0, z: 10, w: W, d: 6, h: H, up: true })
  for (const x of [0, 72, 150, 222, 294]) s.box({ x, y: 6, z: 10, w: 6, d: D - 6, h: H, up: true })
  for (const z of [90, 166]) s.box({ x: 6, y: 6, z, w: W - 12, d: D - 6, h: 5, up: true })
  s.box({ x: 0, y: 0, z: H + 10, w: W, d: D, h: 7, up: true })
  const goods: [number, number, number, number, number, boolean?][] = [[24, 10, 32, 18, 44], [100, 10, 26, 18, 30], [176, 10, 26, 18, 56], [244, 10, 30, 18, 24], [26, 95, 28, 18, 28], [94, 95, 40, 18, 20, true], [246, 95, 26, 18, 36], [28, 171, 24, 18, 50], [98, 171, 30, 18, 34], [174, 171, 32, 18, 22], [248, 171, 24, 18, 44]]
  for (const [x, z, w, d, h, lit] of goods) s.box({ x, y: 24, z, w, d, h, m: lit ? 'brass' : 'paper', up: true, keep: true })
  s.box({ x: 178, y: 24, z: 95, w: 24, d: 18, h: 50, open: true }).box({ x: 178, y: 112, w: 24, d: 18, h: 50, m: 'brass', keep: true })
  return s.line([[190, 60, 120], [190, 121, 60]], { tone: 'accent', dashed: true })
}

/** RENZ: a wall laid course by course; the last bricks are still drawn, not laid. */
const wall: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing })
  const [B, D, H] = [52, 30, 20]
  s.floor(-40, -40, 400, 190)
  for (let r = 0; r < 8; r++) {
    const laid = [7, 7, 7, 6, 6, 4, 3, 1][r]
    const planned = [7, 7, 7, 6, 6, 6, 5, 4][r]
    for (let i = 0; i < planned; i++) s.box({ x: i * B + (r % 2 ? B / 2 : 0), y: 0, z: r * H, w: B - 2, d: D, h: H - 1.5, m: (r === 6 && i === 2) || r === 7 ? 'brass' : 'stone', up: r > 0, open: standing !== 'runs' && i >= laid })
  }
  for (const x of [6, 186, 366]) s.box({ x, y: 78, w: 5, d: 5, h: 176, m: 'paper', keep: true })
  s.box({ x: 0, y: 46, z: 86, w: 378, d: 36, h: 5, m: 'paper', up: true, keep: true })
  s.line([[8, 80, 0], [188, 80, 86]], { tone: 'side', width: 1.6 }).line([[188, 80, 0], [368, 80, 86]], { tone: 'side', width: 1.6 })
  for (const [x, z] of [[270, 0], [288, 0], [279, H]]) s.box({ x, y: 112, z, w: 46, d: 24, h: H - 1.5, m: z ? 'brass' : 'stone', keep: z > 0 })
  return s
}

/** The survey research: a country of small columns; the people who were asked are lit. */
const country: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, cut: 'depth', hatch: 13 })
  const random = seeded(11)
  const hill = (x: number, y: number) => 52 * Math.exp(-(((x - 90) / 90) ** 2 + ((y - 80) / 70) ** 2)) + 78 * Math.exp(-(((x - 250) / 80) ** 2 + ((y - 150) / 80) ** 2)) + 20 * Math.sin(x / 50) * Math.cos(y / 44) + 16
  const asked = new Set(['3,3', '4,3', '3,4', '9,6', '10,6', '10,7', '6,9', '12,2', '12,3', '1,8'])
  s.floor(-20, -20, 360, 260)
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 18; i++) {
      const lit = asked.has(`${i},${j}`)
      const h = Math.max(5, hill(i * 19, j * 19) + random() * 6)
      s.box({ x: i * 19, y: j * 19, w: 14, d: 14, h, m: lit ? 'brass' : random() < 0.16 ? 'paper' : 'stone', up: true, keep: lit })
    }
  return s
}

/** MarketPulse: stalls in rows; the empty places are not empty for the same reason. */
const market: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline' })
  const random = seeded(5)
  s.floor(-20, -20, 340, 240)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) {
      const [x, y, kind] = [i * 54, j * 56, (i * 7 + j * 5) % 11]
      if (kind === 3) {
        s.box({ x, y, w: 38, d: 34, h: 4, open: true })
        continue
      }
      s.box({ x, y, w: 38, d: 34, h: 14 + random() * 18, plain: true }).box({ x: x - 3, y: y - 3, z: 44, w: 44, d: 42, h: 4, plain: true, up: true })
      for (const [a, b] of [[0, 34], [38, 34], [38, 0]]) s.line([[x + a, y + b, 16], [x + a, y + b, 44]], { top: false })
      if (kind === 8) s.box({ x: x + 8, y: y + 8, w: 22, d: 18, h: 26, m: 'brass', up: true, keep: true })
    }
  return s
}

/** ImpactLab: two stairs from one landing, with the programme and without it. */
const stairs: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline' })
  s.floor(-20, -20, 360, 230).box({ x: 0, y: 60, w: 80, d: 90, h: 30 })
  for (let i = 0; i < 7; i++) s.box({ x: 80 + i * 36, y: 10, w: 36, d: 66, h: 30 + (i + 1) * 17, plain: true }).box({ x: 80 + i * 36, y: 134, w: 36, d: 66, h: 30 + (i + 1) * 9, plain: true })
  s.box({ x: 296, y: 10, z: 149, w: 36, d: 66, h: 4, m: 'brass', up: true, keep: true }).box({ x: 296, y: 134, z: 93, w: 36, d: 66, h: 4, m: 'paper', up: true, keep: true })
  for (const line of [[[332, 105, 95], [332, 105, 152]], [[326, 105, 95], [338, 105, 95]], [[326, 105, 152], [338, 105, 152]]] as const) s.line(line, { tone: 'accent', width: 1.6 })
  return s
}

/** RetailSignal: last week's shelf beside the forecast for the next. */
const shelves: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline' })
  const last = [40, 62, 52, 84, 70, 104, 92]
  const next = [52, 48, 66, 72, 92, 84, 118]
  s.floor(-20, -20, 340, 170)
  last.forEach((h, i) => s.box({ x: i * 46, y: 0, w: 32, d: 32, h, plain: true }).box({ x: i * 46, y: 70, w: 32, d: 32, h: next[i], plain: true }).box({ x: i * 46, y: 70, z: next[i], w: 32, d: 32, h: 3, m: 'brass', up: true, keep: true }))
  return s.line(last.map((h, i) => [i * 46 + 16, 16, h + 2]))
}

/** FlowDesk: four desks, and one request on its way between them. */
const desks: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline' })
  s.floor(-20, -20, 360, 240)
  for (const [x, y] of [[0, 20], [130, 0], [130, 130], [260, 70]]) {
    s.box({ x, y, z: 44, w: 84, d: 52, h: 5, up: true })
    for (const [a, b] of [[2, 2], [78, 2], [2, 46], [78, 46]]) s.box({ x: x + a, y: y + b, w: 4, d: 4, h: 44, plain: true })
    s.box({ x: x + 14, y: y + 14, z: 49, w: 40, d: 26, h: 8, plain: true, up: true })
  }
  s.line([[42, 46, 60], [172, 26, 60]]).line([[42, 46, 60], [172, 156, 60]], { dashed: true }).line([[172, 26, 60], [302, 96, 60]], { tone: 'accent', width: 1.6 })
  return s.box({ x: 226, y: 52, z: 62, w: 26, d: 18, h: 4, m: 'brass', up: true, keep: true })
}

/** VerityLab: an answer above, its sources below, one thread for each sentence. */
const answer: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline', cut: 'depth' })
  s.floor(-20, -20, 340, 240)
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 3 + ((i + j) % 3); k++) s.box({ x: i * 80, y: j * 76, z: k * 6, w: 54, d: 44, h: 4, plain: true, up: k > 0 })
  s.box({ x: 70, y: 60, z: 170, w: 170, d: 104, h: 5, m: 'paper', up: true, keep: true })
  ;[140, 110, 132, 90, 120].forEach((w, i) => s.line([[84, 76 + i * 17, 176], [84 + w, 76 + i * 17, 176]], i === 2 ? { tone: 'accent', width: 3 } : { tone: 'mark', width: 2 }))
  for (const [a, b, c, d, lit] of [[100, 76, 27, 22, 0], [190, 93, 187, 22, 0], [150, 110, 107, 98, 1], [120, 144, 27, 174, 0]]) s.line([[a, b, 170], [c, d, 28]], lit ? { tone: 'accent', width: 1.6 } : { dashed: true })
  return s
}

/** DocuLens: a page taken apart into layers; each value keeps its place. */
const page: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline' })
  const values = [[20, 20, 90, 24, 0], [20, 108, 150, 20, 0], [110, 196, 70, 24, 1]]
  s.floor(-30, -30, 250, 310).box({ x: 0, y: 0, w: 210, d: 280, h: 4, m: 'paper', keep: true })
  ;[150, 120, 168, 90, 140, 160, 110, 150, 70, 130, 100].forEach((w, i) => s.line([[20, 24 + i * 22, 5], [20 + w, 24 + i * 22, 5]], { tone: 'mark', width: 2, top: false }))
  s.box({ x: 0, y: 0, z: 80, w: 210, d: 280, h: 2, up: true })
  for (const [x, y, w, d] of values) s.box({ x, y, z: 82, w, d, h: 3, plain: true, up: true })
  for (const [x, y, w, d, lit] of values) {
    const thread = lit ? ({ tone: 'accent', width: 1.6 } as const) : { dashed: true }
    s.box({ x, y, z: 158, w, d, h: 6, m: lit ? 'brass' : 'paper', up: true, keep: true })
    s.line([[x, y + d, 85], [x, y + d, 158]], thread).line([[x + w, y + d, 85], [x + w, y + d, 158]], thread).line([[x + w, y + d, 5], [x + w, y + d, 80]], thread)
  }
  return s
}

/** VisionInspect: a field of parts under a lamp; one is not like the others. */
const lamp: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline', cut: 'depth' })
  s.floor(-20, -20, 330, 250)
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 8; i++) {
      const odd = i === 5 && j === 3
      s.box({ x: i * 39, y: j * 39, w: 30, d: 30, h: odd ? 20 : 12, m: odd ? 'brass' : 'stone', keep: odd, plain: true })
      if (!odd && (i + j) % 2 === 0) s.box({ x: i * 39 + 9, y: j * 39 + 9, z: 12, w: 12, d: 12, h: 5, plain: true, up: true })
    }
  for (const line of [[[210, 132, 180], [195, 117, 22], [225, 117, 22], [225, 147, 22], [195, 147, 22], [210, 132, 180]], [[210, 132, 180], [225, 117, 22]], [[210, 132, 180], [225, 147, 22]]] as [number, number, number][][]) s.line(line, { tone: 'accent', width: 1.6 })
  return s.box({ x: 194, y: 116, z: 180, w: 32, d: 32, h: 22, up: true })
}

/** LinguaBridge: two banks, one span; the words cross it. */
const bridge: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing, made: 'outline' })
  const arc = (t: number) => 60 + 46 * Math.sin(Math.PI * t)
  s.floor(-20, -10, 400, 170).box({ x: 0, y: 0, w: 80, d: 150, h: 60 }).box({ x: 300, y: 0, w: 80, d: 150, h: 60 })
  for (let i = 0; i < 11; i++) s.box({ x: 80 + i * 20, y: 50, z: arc((i + 0.5) / 11) - 8, w: 20, d: 50, h: 8, plain: true, up: true })
  ;[90, 140, 196, 246].forEach((x, i) => s.box({ x, y: 64, z: arc((x - 80) / 220) + 2, w: 26, d: 20, h: 14, m: i % 2 ? 'brass' : 'paper', up: true, keep: true }))
  return s
}

/** AXIIS, small: a floor of hands, the gate, and the mind above it. Its large drawing is the sphere. */
const gate: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing })
  s.floor(-20, -20, 290, 230).box({ x: 0, y: 0, w: 260, d: 200, h: 12 })
  for (const [x, y] of [[24, 24], [98, 24], [172, 24], [24, 108], [98, 108], [172, 108]]) s.box({ x, y, z: 12, w: 54, d: 54, h: 12, up: true, open: standing !== 'runs' })
  s.box({ x: 0, y: 0, z: 84, w: 260, d: 200, h: 6, m: 'brass', up: true, keep: true }).box({ x: 100, y: 70, z: 90, w: 60, d: 60, h: 3, m: 'ink', up: true, keep: true })
  s.box({ x: 0, y: 0, z: 160, w: 260, d: 200, h: 12, up: true, keep: standing !== 'design' }).box({ x: 60, y: 44, z: 172, w: 140, d: 112, h: 22, m: 'paper', up: true })
  return s.line([[130, 100, 160], [130, 100, 93]], { tone: 'accent', width: 1.6 })
}

/** FX Intelligence Lab, small: six rooms in a row, and a door that is bricked up. */
const laboratory: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing })
  s.floor(-20, -20, 440, 150).box({ x: 0, y: 0, w: 420, d: 110, h: 8 }).box({ x: 0, y: 0, z: 8, w: 420, d: 6, h: 96, up: true })
  for (let i = 0; i <= 6; i++) {
    const x = i * 68
    s.box({ x, y: 6, z: 8, w: 6, d: 34, h: 96, up: true }).box({ x, y: 72, z: 8, w: 6, d: 38, h: 96, up: true }).box({ x, y: 40, z: 78, w: 6, d: 32, h: 26, up: true })
  }
  s.box({ x: 408, y: 40, z: 8, w: 6, d: 32, h: 70, m: 'brass', up: true, keep: true }).box({ x: 414, y: 6, z: 8, w: 6, d: 104, h: 96, up: true })
  for (let i = 0; i < 6; i++) for (let k = 0; k < 6 - i; k++) s.box({ x: i * 68 + 16 + (k % 3) * 15, y: 48 + Math.floor(k / 3) * 15, z: 8, w: 9, d: 9, h: 9, m: i < 3 ? 'paper' : 'brass', up: true, keep: true })
  return s.line([[-24, 56, 30], [404, 56, 30]], { tone: 'accent', dashed: true })
}

export const OBJECTS: Record<ProjectFigureKey, Draw> = {
  'survey-weights': country,
  'price-gaps': market,
  counterfactual: stairs,
  'forecast-fan': shelves,
  storefront: cabinet,
  'brick-course': wall,
  'state-machine': desks,
  'cited-claim': answer,
  'marked-page': page,
  'odd-cell': lamp,
  'two-tongues': bridge,
  ledger: house,
  gate,
  strata: laboratory,
}

/** A site marked out with pegs and string: nothing is built, and something could be. */
export const site: Draw = (palette, standing) => {
  const s = new Scene({ palette, standing })
  s.floor(-20, -20, 340, 230)
  for (const [x, y] of [[20, 20], [290, 20], [20, 180], [290, 180], [160, 20], [160, 180]]) s.box({ x, y, w: 7, d: 7, h: 44, m: 'brass', keep: true })
  s.line([[24, 24, 34], [294, 24, 34], [294, 184, 34], [24, 184, 34], [24, 24, 34]], { tone: 'accent', width: 1.6 }).line([[164, 24, 34], [164, 184, 34]], { tone: 'accent', width: 1.6 })
  return s.box({ x: 44, y: 44, w: 96, d: 116, h: 2, open: true })
}

/** One block, to say what the three ways of drawing mean. */
export const block: Draw = (palette, standing) => new Scene({ palette, standing, made: 'outline' }).box({ x: 0, y: 0, w: 70, d: 70, h: 62 })
