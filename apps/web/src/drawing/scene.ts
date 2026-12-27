import type { Material, Palette } from './palette'

// The drawing engine (ADR-0049): solid objects in the architect's 30/60
// axonometric, one light, one shadow, engraved lines. Plain arithmetic that
// writes SVG text, so it runs on the server, in a test and nowhere else.

/** How much of a thing stands: it runs, it is being built, it is a design. */
export const STANDINGS = ['runs', 'building', 'design'] as const
export type Standing = (typeof STANDINGS)[number]

type Point = readonly [x: number, y: number, z: number]
type Flat = readonly [number, number]

export type Box = {
  x: number
  y: number
  z?: number
  w: number
  d: number
  h: number
  m?: Material
  /** Drawn as an outline whatever the state: something that is missing on purpose. */
  open?: boolean
  /** Drawn solid whatever the state: the one thing the drawing is about. */
  keep?: boolean
  /** No hidden edges: for small things in a crowd. */
  plain?: boolean
  /** Casts no shadow on the ground. */
  up?: boolean
  /** The distance of the engraved lines. */
  k?: number
  /** The part it belongs to, for a drawing that can be operated. */
  part?: string
}
type Placed = Required<Pick<Box, 'x' | 'y' | 'z' | 'w' | 'd' | 'h' | 'm' | 'k'>> & Pick<Box, 'plain' | 'up' | 'part'> & { line: boolean; bounds?: [number, number, number, number] }

export type Stroke = { tone?: 'thread' | 'mark' | 'accent' | 'side'; width?: number; dashed?: boolean; top?: boolean }

const n1 = (value: number) => String(+value.toFixed(1))

export type SceneOptions = { palette: Palette; standing: Standing; /** What the authored state is: solid work, or a design. */ made?: 'solid' | 'outline'; cut?: 'height' | 'depth'; angle?: number; hatch?: number }

export class Scene {
  private readonly boxes: Box[] = []
  private readonly under: string[] = []
  private readonly over: string[] = []
  private extent: [number, number, number, number] | null = null
  private readonly cos: number
  private readonly sin: number
  private readonly options: Required<SceneOptions>

  constructor(options: SceneOptions) {
    this.options = { made: 'solid', cut: 'height', angle: 30, hatch: 5, ...options }
    this.cos = Math.cos((this.options.angle * Math.PI) / 180)
    this.sin = Math.sin((this.options.angle * Math.PI) / 180)
  }

  /** Where a point of the object lies on the sheet. */
  at(x: number, y: number, z = 0): Flat {
    return [x * this.cos - y * this.sin, x * this.sin + y * this.cos - z]
  }

  private path(points: readonly Point[]): string {
    return points.map((point) => this.at(...point).map(n1).join(',')).join(' ')
  }

  private see(points: readonly Point[]) {
    for (const point of points) {
      const [x, y] = this.at(...point)
      this.extent = this.extent ? [Math.min(this.extent[0], x), Math.min(this.extent[1], y), Math.max(this.extent[2], x), Math.max(this.extent[3], y)] : [x, y, x, y]
    }
  }

  box(box: Box): this {
    const { x, y, z = 0, w, d, h } = box
    this.boxes.push(box)
    this.see([[x, y, z], [x + w, y, z], [x, y + d, z], [x + w, y + d, z], [x, y, z + h], [x + w, y, z + h], [x, y + d, z + h], [x + w, y + d, z + h]])
    return this
  }

  /** The ground a thing stands on. */
  floor(x0: number, y0: number, x1: number, y1: number): this {
    const corners: Point[] = [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]]
    this.under.push(`<polygon points="${this.path(corners)}" fill="${this.options.palette.floor}" stroke="none"/>`)
    this.see(corners)
    return this
  }

  line(points: readonly Point[], { tone = 'thread', width = 1.2, dashed = false, top = true }: Stroke = {}): this {
    const { palette } = this.options
    const colour = tone === 'side' ? palette.paper[2] : palette[tone]
    ;(top ? this.over : this.under).push(`<polyline points="${this.path(points)}" stroke="${colour}" stroke-width="${width}"${dashed ? ' stroke-dasharray="3 5"' : ''}/>`)
    this.see(points)
    return this
  }

  /** What is written in is drawn last, over everything. */
  note(svg: string): this {
    this.over.push(svg)
    return this
  }

  /** The boxes as the state asks: solid, an outline, or cut where the work has got to. */
  private placed(): Placed[] {
    const { standing, made, cut, hatch } = this.options
    const tops = this.boxes.map((box) => (box.z ?? 0) + box.h)
    const level = Math.max(...tops) * 0.5
    const reach = Math.max(...this.boxes.map((box) => box.y + box.d)) * 0.5
    return this.boxes.flatMap((box): Placed[] => {
      const base = { ...box, z: box.z ?? 0, m: box.m ?? 'stone', k: box.k ?? hatch }
      const solid = { ...base, line: false }
      const outline = { ...base, line: true, plain: box.plain ?? true, up: true }
      if (box.open) return [outline]
      if (box.keep) return [solid]
      if (standing === 'runs') return [solid]
      if (standing === 'design') return [{ ...outline, plain: made === 'outline' ? box.plain : true }]
      if (cut === 'depth') return [box.y + box.d / 2 > reach ? outline : solid]
      if (base.z + base.h <= level) return [solid]
      if (base.z >= level) return [outline]
      // A tall thing is built up to the line, and drawn above it.
      return base.h < level * 0.3 ? [solid] : [{ ...solid, h: level - base.z }, { ...outline, z: level, h: base.z + base.h - level }]
    })
  }

  private lines(from: Flat, to: Flat, z: number, h: number, step: number): string {
    let d = ''
    for (let k = step; k < h - 0.01; k += step) d += `M${this.at(from[0], from[1], z + k).map(n1).join(' ')}L${this.at(to[0], to[1], z + k).map(n1).join(' ')}`
    return d
  }

  private draw({ x, y, z, w, d, h, m, k, plain, line, part }: Placed): string {
    const { palette } = this.options
    const X = x + w
    const Y = y + d
    const Z = z + h
    const top: Point[] = [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]
    const front: Point[] = [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]
    const side: Point[] = [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]
    const route = (points: Point[]) => `M${this.path(points).replaceAll(' ', 'L')}`
    const open = `<g${part ? ` data-part="${part}"` : ''}`
    if (line) {
      const hidden = plain ? '' : `<path d="${route([[X, y, z], [x, y, z], [x, Y, z]])}${route([[x, y, z], [x, y, Z]])}" stroke="${palette.hidden}" stroke-width=".8" stroke-dasharray="2 4"/>`
      return `${open}><polygon points="${this.path([[x, y, Z], [X, y, Z], [X, y, z], [X, Y, z], [x, Y, z], [x, Y, Z]])}" fill="${palette.ghost}" stroke="none"/>${hidden}<path d="${route([[x, Y, z], [x, Y, Z], [x, y, Z], [X, y, Z], [X, y, z], [X, Y, z], [x, Y, z]])}${route([[x, Y, Z], [X, Y, Z], [X, y, Z]])}${route([[X, Y, z], [X, Y, Z]])}" stroke="${palette.outline}"/></g>`
    }
    const [light, middle, shade, edge] = palette[m]
    const engraved = this.lines([X, y], [X, Y], z, h, k * 0.62)
    const faint = this.lines([x, Y], [X, Y], z, h, k * 1.25)
    return (
      `${open}><polygon points="${this.path(side)}" fill="${shade}"/>${engraved ? `<path d="${engraved}" stroke="${palette.hatch}" stroke-width=".9"/>` : ''}` +
      `<polygon points="${this.path(front)}" fill="${middle}"/>${faint ? `<path d="${faint}" stroke="${palette.hatch}" stroke-width=".9" stroke-opacity=".6"/>` : ''}` +
      `<polygon points="${this.path(top)}" fill="${light}"/><path d="${route([[x, Y, z], [x, Y, Z], [x, y, Z], [X, y, Z], [X, y, z]])}${route([[x, Y, Z], [X, Y, Z], [X, y, Z]])}${route([[X, Y, z], [X, Y, Z]])}" stroke="${edge}" stroke-width=".8"/></g>`
    )
  }

  /** The foot of a thing and the foot of its shadow. */
  private cast(x: number, y: number, w: number, d: number, h: number): Flat[] {
    const long = 0.55 * h
    const foot: Flat[] = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]
    return [...foot, ...foot.map(([a, b]): Flat => [a + long, b - long * 0.18])]
  }

  private shadow({ x, y, z, w, d, h }: Placed): string {
    const points = this.cast(x, y, w, d, h).map(([a, b]) => this.at(a, b, z))
    return `<polygon points="${hull(points).map((point) => point.map(n1).join(',')).join(' ')}" fill="${this.options.palette.shadow}" stroke="none"/>`
  }

  /** From the back to the front, so what is nearer covers what is behind it. */
  private ordered(boxes: Placed[]): Placed[] {
    const bounds = (box: Placed) => {
      if (box.bounds) return box.bounds
      const corners = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => this.at(box.x + i * box.w, box.y + j * box.d, box.z + k * box.h))))
      return (box.bounds = [Math.min(...corners.map((c) => c[0])), Math.min(...corners.map((c) => c[1])), Math.max(...corners.map((c) => c[0])), Math.max(...corners.map((c) => c[1]))])
    }
    const meet = (a: Placed, b: Placed) => {
      const p = bounds(a)
      const q = bounds(b)
      return p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]
    }
    const behind = (a: Placed, b: Placed) => a.x + a.w <= b.x + 1e-6 || a.y + a.d <= b.y + 1e-6 || a.z + a.h <= b.z + 1e-6
    const waits = boxes.map((b, j) => boxes.flatMap((a, i) => (i !== j && meet(a, b) && behind(a, b) && !(behind(b, a) && i > j) ? [i] : [])))
    const left = new Set(boxes.keys())
    const out: Placed[] = []
    while (left.size > 0) {
      const free = [...left].filter((j) => waits[j].every((i) => !left.has(i)))
      const next = free.length > 0 ? free : [[...left].sort((a, b) => boxes[a].x * this.sin + boxes[a].y * this.cos + boxes[a].z - (boxes[b].x * this.sin + boxes[b].y * this.cos + boxes[b].z))[0]]
      for (const j of next) {
        out.push(boxes[j])
        left.delete(j)
      }
    }
    return out
  }

  /** The drawing: its box on the sheet and its shapes. */
  draft({ pad = 6, view }: { pad?: number; view?: readonly [number, number, number, number] } = {}): { view: [number, number, number, number]; shapes: string } {
    const boxes = this.placed()
    // The sheet is as large as the thing is when it stands, so it does not jump from one state to the next.
    for (const { x, y, z = 0, w, d, h, up } of this.boxes) if (!up) this.see(this.cast(x, y, w, d, h).map(([a, b]) => [a, b, z]))
    const shadows = boxes.filter((box) => !box.up && !box.line).map((box) => this.shadow(box))
    const [x0, y0, x1, y1] = view ?? (this.extent ? [this.extent[0] - pad, this.extent[1] - pad, this.extent[2] + pad, this.extent[3] + pad] : [0, 0, 1, 1])
    return {
      view: [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)],
      shapes: `<g fill="none" stroke-linejoin="round" stroke-linecap="round">${this.under.join('')}${shadows.join('')}${this.ordered(boxes).map((box) => this.draw(box)).join('')}${this.over.join('')}</g>`,
    }
  }
}

function hull(points: Flat[]): Flat[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const turn = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: Flat[]) => {
    const kept: Flat[] = []
    for (const point of list) {
      while (kept.length > 1 && turn(kept[kept.length - 2], kept[kept.length - 1], point) <= 0) kept.pop()
      kept.push(point)
    }
    kept.pop()
    return kept
  }
  return [...half(sorted), ...half([...sorted].reverse())]
}

/** The same "random" numbers every time, so a drawing never changes by itself. */
export function seeded(seed: number): () => number {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

export const asFile = ({ view, shapes }: { view: readonly number[]; shapes: string }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}" width="${Math.round(view[2])}" height="${Math.round(view[3])}">${shapes}</svg>`
