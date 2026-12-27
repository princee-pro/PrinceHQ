import { seeded } from './scene'

/**
 * The core of AXIIS (ADR-0049): strands wound into a sphere, as in the
 * program's own window. Geometry with a seed, the same every time. Whole
 * numbers on a sheet of 2,000, so the file stays small.
 */
export function sphere({ strands = 160, steps = 48, seed = 23, radius = 960 }: { strands?: number; steps?: number; seed?: number; radius?: number } = {}) {
  const random = seeded(seed)
  const colours = ['#dff4ff', '#a9ddff', '#76caff', '#4f97f2', '#2f62d8']
  // Strands of one colour and weight share a path: the front ones over the back ones.
  const groups = { back: new Map<string, string>(), front: new Map<string, string>() }
  for (let i = 0; i < strands; i++) {
    const [tilt, spin, wave, waves, phase, reach] = [random() * Math.PI, random() * Math.PI * 2, 0.05 + random() * 0.1, 2 + Math.floor(random() * 3), random() * 6.28, 0.9 + random() * 0.1]
    const u = [Math.cos(spin) * Math.cos(tilt), Math.sin(spin) * Math.cos(tilt), -Math.sin(tilt)]
    const v = [-Math.sin(spin), Math.cos(spin), 0]
    const n = [Math.cos(spin) * Math.sin(tilt), Math.sin(spin) * Math.sin(tilt), Math.cos(tilt)]
    const colour = colours[Math.min(4, Math.floor(random() * 5.4))]
    const weight = [1.6, 2.6, 4, 7][Math.min(3, Math.floor(random() ** 2.2 * 4))]
    const points: [x: number, y: number, near: boolean][] = []
    for (let j = 0; j <= steps; j++) {
      const t = (j / steps) * Math.PI * 2
      const o = wave * Math.sin(waves * t + phase)
      const m = Math.sqrt(1 - o * o)
      const [x, y, z] = [0, 1, 2].map((k) => reach * (m * (Math.cos(t) * u[k] + Math.sin(t) * v[k]) + o * n[k]))
      points.push([Math.round(x * radius), Math.round(y * radius), z > 0])
    }
    for (let j = 0; j < steps; ) {
      const near = points[j + 1][2]
      let end = j + 1
      while (end < steps && points[end + 1][2] === near) end++
      const d = `M${points[j][0]} ${points[j][1]}l${points.slice(j + 1, end + 1).map(([x, y], k) => `${x - points[j + k][0]} ${y - points[j + k][1]}`).join(' ')}`.replaceAll(' -', '-')
      const group = near ? groups.front : groups.back
      const key = `stroke="${colour}" stroke-width="${near ? weight : +(weight * 0.7).toFixed(1)}"`
      group.set(key, (group.get(key) ?? '') + d)
      j = end
    }
  }
  const layer = (group: Map<string, string>, opacity: number) => `<g opacity="${opacity}">${[...group].map(([look, d]) => `<path ${look} d="${d}"/>`).join('')}</g>`
  return {
    view: [-1000, -1000, 2000, 2000] as const,
    shapes: `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${layer(groups.back, 0.26)}${layer(groups.front, 0.92)}</g>`,
  }
}
