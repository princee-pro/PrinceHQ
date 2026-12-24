import type { LearningMap } from './learning-map'

// The geometry of the page openings (ADR-0020): every page opens with a
// drawing made from its own records, or from the mathematics of its subject.
// Pure functions, no randomness: the same records always draw the same lines.

export type Point = [number, number]

/** A repeatable sequence of numbers in [0, 1). */
export function sequence(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/** A standard normal value from a sequence (Box and Muller). */
export const normal = (next: () => number): number => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())

/** Twenty 95% intervals around one true value. Exactly the ones that do not contain it are marked. */
export function intervals(count = 20, seed = 11): { at: number; half: number; misses: boolean }[] {
  const next = sequence(seed)
  return Array.from({ length: count }, () => {
    const size = 0.55 + next() * 0.9
    const at = normal(next) * size
    const half = 1.96 * size
    return { at, half, misses: Math.abs(at) > half }
  })
}

/** The skill the most lines of the map pass through, and every line it touches. */
export function busiestSkill(map: LearningMap): { id: string; label: string } | null {
  const degree = (id: string) => map.left.filter((line) => line.b === id).length + map.right.filter((line) => line.a === id).length
  const best = [...map.skills].sort((a, b) => degree(b.id) - degree(a.id))[0]
  return best ? { id: best.id, label: best.label } : null
}

export type SkillPair = { a: number; b: number; weight: number }

/** Pairs of skills the same projects need, at least `least` of them, the strongest first. Numbers are places in `order`. */
export function skillPairs(order: string[], projects: { skills: string[] }[], least = 2): SkillPair[] {
  const place = new Map(order.map((slug, index) => [slug, index]))
  const weights = new Map<string, SkillPair>()
  for (const project of projects) {
    const places = [...new Set(project.skills.flatMap((slug) => place.get(slug) ?? []))].sort((a, b) => a - b)
    places.forEach((a, index) => {
      for (const b of places.slice(index + 1)) {
        const key = `${a}-${b}`
        const pair = weights.get(key) ?? { a, b, weight: 0 }
        pair.weight += 1
        weights.set(key, pair)
      }
    })
  }
  return [...weights.values()].filter((pair) => pair.weight >= least).sort((a, b) => b.weight - a.weight || a.a - b.a || a.b - b.b)
}

/** The closest neighbours of each project by the skills they share: one line each, never drawn twice. */
export function projectLinks(projects: { skills: string[] }[]): [number, number][] {
  const links = new Map<string, [number, number]>()
  projects.forEach((project, index) => {
    const own = new Set(project.skills)
    const best = projects
      .map((other, at) => ({ at, shared: at === index ? 0 : other.skills.filter((slug) => own.has(slug)).length }))
      .sort((a, b) => b.shared - a.shared || a.at - b.at)
      .slice(0, 2)
      .filter(({ shared }) => shared > 0)
    for (const { at } of best) links.set([index, at].sort((a, b) => a - b).join('-'), index < at ? [index, at] : [at, index])
  })
  return [...links.values()]
}

const path = (points: Point[], close = false): string => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${close ? 'Z' : ''}`

/** One turn of a rose engine: a circle of radius `base` that swells `lobes` times by `swell`. */
export function guilloche(cx: number, cy: number, base: number, swell: number, lobes: number, turn: number, steps = 360): string {
  return path(
    Array.from({ length: steps }, (_, index): Point => {
      const angle = (index / steps) * 2 * Math.PI
      const r = base + swell * Math.sin(lobes * angle + turn)
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]
    }),
    true,
  )
}

/** Contour lines of a height function on a grid (marching squares), one path per level. */
export function contours(height: (x: number, y: number) => number, width: number, depth: number, step: number, levels: number[]): string[] {
  const columns = Math.floor(width / step)
  const rows = Math.floor(depth / step)
  const grid = Array.from({ length: rows + 1 }, (_, row) => Array.from({ length: columns + 1 }, (_, column) => height(column * step, row * step)))
  return levels.map((level) => {
    let d = ''
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const corners = [grid[row][column], grid[row][column + 1], grid[row + 1][column + 1], grid[row + 1][column]]
        const spots: Point[] = [
          [column, row],
          [column + 1, row],
          [column + 1, row + 1],
          [column, row + 1],
        ]
        const cuts: Point[] = []
        for (let edge = 0; edge < 4; edge += 1) {
          const [from, to] = [corners[edge], corners[(edge + 1) % 4]]
          if (from < level === to < level) continue
          const part = (level - from) / (to - from)
          const [a, b] = [spots[edge], spots[(edge + 1) % 4]]
          cuts.push([(a[0] + (b[0] - a[0]) * part) * step, (a[1] + (b[1] - a[1]) * part) * step])
        }
        for (let index = 0; index + 1 < cuts.length; index += 2) d += path([cuts[index], cuts[index + 1]])
      }
    }
    return d
  })
}
