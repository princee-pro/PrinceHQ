import type { Palette } from './palette'
import { Scene, seeded, type Box, type Standing } from './scene'

/** The rooms of the lab, in the order a number walks through them. */
export const LAB_ROOMS = ['quotes', 'clocks', 'bars', 'engine', 'statistics', 'registry'] as const
export type LabRoom = (typeof LAB_ROOMS)[number]

/**
 * FX Intelligence Lab, large: six rooms with the front wall taken away, and a
 * last wall whose doorway is bricked up, because the lab cannot trade. What is
 * in a room is solid, half or outline, as that part of the work is.
 */
export function rooms(palette: Palette, standings: Partial<Record<LabRoom, Standing>> = {}): ReturnType<Scene['draft']> {
  const s = new Scene({ palette, standing: 'runs', angle: 8, hatch: 6 })
  const [W, D, H, E] = [212, 170, 196, 150]
  const random = seeded(3)
  s.box({ x: 0, y: 0, w: 6 * W + 10, d: D, h: 14 }).box({ x: 0, y: 0, z: 14, w: 6 * W + 10, d: 8, h: H, up: true, k: 9 })
  for (let i = 0; i <= 6; i++) {
    const x = i * W
    s.box({ x, y: 8, z: 14, w: 10, d: 62, h: H, up: true }).box({ x, y: 118, z: 14, w: 10, d: D - 118, h: H, up: true }).box({ x, y: 70, z: 148, w: 10, d: 48, h: H - 134, up: true })
  }
  /** Things in a room: the first ones stand when it is being built, all of them when it runs. */
  const furnish = (room: LabRoom, things: Box[]) => {
    const x = LAB_ROOMS.indexOf(room) * W
    const standing = standings[room] ?? 'building'
    const built = standing === 'runs' ? things.length : standing === 'design' ? 0 : Math.ceil(things.length / 2)
    things.forEach((thing, index) => s.box({ up: true, m: 'paper', ...thing, x: x + thing.x, z: thing.z ?? 14, open: index >= built }))
  }
  furnish('quotes', [0, 1, 2, 3].flatMap((k): Box[] => [{ x: 34 + k * 42, y: 84, w: 13, d: 13, h: 30 + [4, 12, 0, 8][k] }, { x: 50 + k * 42, y: 84, w: 13, d: 13, h: 44 + [6, 14, 2, 10][k], m: 'brass' }]))
  s.box({ x: 40, y: 28, z: 86, w: 120, d: 14, h: 44, open: true }).box({ x: -96, y: 92, w: 16, d: 16, h: 34, open: true }).box({ x: -74, y: 92, w: 16, d: 16, h: 46, open: true })
  furnish('clocks', [{ x: 34, y: 30, w: 62, d: 12, h: 104 }, { x: 122, y: 30, w: 62, d: 12, h: 104 }])
  for (const [x, hour, minute] of [[34, [0, 18], [12, 2]], [122, [14, 8], [-9, -10]]] as const) {
    const [cx, cy, cz] = [W + x + 31, 42.5, 76]
    const face = Array.from({ length: 25 }, (_, a): [number, number, number] => [cx + 23 * Math.cos((a / 24) * 2 * Math.PI), cy, cz + 23 * Math.sin((a / 24) * 2 * Math.PI)])
    s.line(face, { tone: 'thread', width: 1.6 })
    for (const [dx, dz] of [hour, minute]) s.line([[cx, cy, cz], [cx + dx, cy, cz + dz]], { tone: 'thread', width: 1.6 })
  }
  furnish('bars', [40, 66, 52, 84, 70, 98, 60].map((h, k): Box => ({ x: 32 + k * 24, y: 86, w: 15, d: 15, h, m: k === 5 ? 'brass' : 'paper' })))
  furnish('engine', [{ x: 28, y: 80, w: 162, d: 34, h: 16, m: 'stone' }, { x: 70, y: 22, w: 84, d: 34, h: 60, m: 'stone' }, ...[0, 1, 2].map((k): Box => ({ x: 36 + k * 31, y: 88, z: 30, w: 16, d: 16, h: 16 })), ...[3, 4].map((k): Box => ({ x: 36 + k * 31, y: 88, z: 30, w: 16, d: 16, h: 16 })), { x: 70, y: 22, z: 74, w: 84, d: 34, h: 46, m: 'stone' }, { x: 170, y: 88, z: 30, w: 12, d: 12, h: 12 }])
  furnish('statistics', [10, 22, 44, 72, 92, 72, 44, 22, 10].map((h, k): Box => ({ x: 26 + k * 19.5, y: 88, w: 13, d: 13, h, m: k >= 7 ? 'brass' : 'paper' })))
  furnish('registry', [0, 1, 2].flatMap((k): Box[] => [{ x: 30, y: 24, z: 14 + k * 48, w: 150, d: 40, h: 6, m: 'stone' }, ...Array.from({ length: 6 }, (_, j): Box => ({ x: 36 + j * 23.5, y: 30, z: 20 + k * 48, w: 15, d: 28, h: 26 + random() * 12, m: (k * 6 + j) % 8 === 5 ? 'brass' : 'paper' }))]))
  // After the last room: a doorway, and the doorway is bricked up.
  const X = 6 * W + 10
  s.box({ x: X, y: 0, w: E, d: 64, h: 14 }).box({ x: X, y: 0, z: 14, w: 34, d: 8, h: H, up: true, k: 9 }).box({ x: X + 116, y: 0, z: 14, w: E - 116, d: 8, h: H, up: true, k: 9 }).box({ x: X + 34, y: 0, z: 166, w: 82, d: 8, h: H - 152, up: true, k: 9 })
  for (let course = 0; course < 8; course++) for (const [a, b] of course % 2 ? [[0, 20], [20, 41], [61, 21]] : [[0, 41], [41, 41]]) s.box({ x: X + 34 + a, y: 0, z: 14 + course * 19, w: b - 1.5, d: 9, h: 17.8, m: 'brass', up: true, k: 99 })
  return s.draft({ view: [-112, -226, 6 * W + 196, 398] })
}
