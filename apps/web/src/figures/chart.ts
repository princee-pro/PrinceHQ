// The geometry of a chart (ADR-0051), as plain sums a test can check. One
// ink on paper: series differ by line, mark and label, never by a hue.

import type { ChartKind, ChartPoint } from '@/content/chart-text'

export type ChartSpec = { kind: ChartKind; log: boolean; percent: boolean; from: number | null; to: number | null; mark: { at: number; label: string | null } | null; points: ChartPoint[] }

export type Tick = { at: number; label: string }
export type Series = { name: string; index: number; points: { x: number; y: number; low: number | null; high: number | null }[]; label: { x: number; y: number } | null }

const unique = (values: string[]) => [...new Set(values)]
export const seriesOf = (points: ChartPoint[]) => unique(points.map(({ series }) => series))
export const placesOf = (points: ChartPoint[]) => unique(points.map(({ x }) => x))

/** 0.1234 as “12.3%”, 10000 as “10,000”, 0.05 as “0.05”. */
export function say(value: number, percent: boolean, digits?: number): string {
  if (percent) return `${(value * 100).toFixed(digits ?? (Math.abs(value * 100 - Math.round(value * 100)) < 0.05 ? 0 : 1))}%`
  if (Math.abs(value) >= 1000) return Math.round(value).toLocaleString('en-US')
  if (digits !== undefined) return value.toFixed(digits)
  return String(Number(value.toPrecision(3)))
}

/** Round steps of 1, 2 or 5 that cover the values, at most `most` of them. */
export function evenTicks(low: number, high: number, most = 6): number[] {
  const span = high - low || 1
  const raw = span / most
  const size = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * size).find((s) => span / s <= most) ?? 10 * size
  const first = Math.ceil(low / step - 1e-9) * step
  const out: number[] = []
  for (let v = first; v <= high + step * 1e-6; v += step) out.push(Number(v.toPrecision(12)))
  return out
}

/** 1, 10, 100 …, with 2 and 5 between them where there is room. */
export function logTicks(low: number, high: number): number[] {
  const decades = Math.log10(high / low)
  const parts = decades > 3 ? [1] : [1, 2, 5]
  const out: number[] = []
  for (let e = Math.floor(Math.log10(low)); e <= Math.ceil(Math.log10(high)); e += 1) for (const p of parts) out.push(p * 10 ** e)
  return out.filter((v) => v >= low * 0.999 && v <= high * 1.001)
}

/** Labels at the ends of lines, moved apart until each has its own line of text. */
export function apart(places: number[], gap: number, low: number, high: number): number[] {
  const order = places.map((y, index) => ({ y, index })).sort((a, b) => a.y - b.y)
  for (let round = 0; round < 60; round += 1) {
    let moved = false
    for (let i = 1; i < order.length; i += 1) {
      const lack = gap - (order[i].y - order[i - 1].y)
      if (lack > 0.01) {
        order[i - 1].y -= lack / 2
        order[i].y += lack / 2
        moved = true
      }
    }
    if (order.length > 0) {
      const under = low - order[0].y
      if (under > 0) order.forEach((item) => (item.y += under))
      const over = order[order.length - 1].y - high
      if (over > 0) order.forEach((item) => (item.y -= over))
    }
    if (!moved) break
  }
  const out = Array<number>(places.length)
  for (const { y, index } of order) out[index] = y
  return out
}

const CHAR = 7.6
export const widthOf = (text: string) => Math.ceil(text.length * CHAR)

function range(spec: ChartSpec): [number, number] {
  const values = spec.points.flatMap(({ y, low, high }) => [y, low ?? y, high ?? y])
  if (spec.mark) values.push(spec.mark.at)
  const [min, max] = [Math.min(...values), Math.max(...values)]
  const room = (max - min || Math.abs(max) || 1) * 0.06
  return [spec.from ?? (min >= 0 && min < room * 6 ? 0 : min - room), spec.to ?? max + room]
}

export type LinesPlot = { width: number; height: number; box: { x: number; y: number; w: number; h: number }; xTicks: Tick[]; yTicks: Tick[]; series: Series[]; mark: { y: number; label: string | null } | null; dense: boolean }

export function linesPlot(spec: ChartSpec, width: number, height: number, direct: boolean): LinesPlot {
  const names = seriesOf(spec.points)
  const [y0, y1] = range(spec)
  const yValues = evenTicks(y0, y1, 5)
  const yLabels = yValues.map((v) => say(v, spec.percent))
  const left = Math.max(...yLabels.map(widthOf)) + 14
  const right = direct ? Math.max(...names.map(widthOf)) + 22 : 14
  const box = { x: left, y: 14, w: width - left - right, h: height - 14 - 30 }
  const xs = spec.points.map(({ x }) => Number(x))
  // A zero has no place on a logarithmic scale; the smallest value above it opens the scale.
  const [x0, x1] = [Math.min(...xs.filter((x) => !spec.log || x > 0)), Math.max(...xs)]
  const tx = (v: number) => (spec.log ? Math.log10(Math.max(v, x0)) : v)
  const px = (v: number) => box.x + 8 + ((tx(v) - tx(x0)) / (tx(x1) - tx(x0) || 1)) * (box.w - 16)
  const py = (v: number) => box.y + box.h - ((v - y0) / (y1 - y0)) * box.h
  // An interval that leaves the frame is cut at its edge; the caption says so.
  const inside = (v: number) => py(Math.min(Math.max(v, y0), y1))
  let xValues = spec.log ? logTicks(x0, x1) : unique(spec.points.map(({ x }) => x)).length <= 9 && width > 500 ? unique(spec.points.map(({ x }) => x)).map(Number) : evenTicks(x0, x1, width > 500 ? 8 : 5)
  // Labels that would touch are left out, never shrunk.
  const kept: number[] = []
  for (const v of [...xValues].sort((a, b) => a - b)) {
    const last = kept[kept.length - 1]
    const touches = last !== undefined && px(v) - px(last) <= (widthOf(say(v, false)) + widthOf(say(last, false))) / 2 + 10
    if (!touches) kept.push(v)
    // Where the scale ends matters more than the step before it.
    else if (v === x1 && kept.length > 1) kept.splice(-1, 1, v)
  }
  xValues = kept
  const series = names.map((name, index) => {
    const points = spec.points.filter((p) => p.series === name).map((p) => ({ x: px(Number(p.x)), y: py(p.y), low: p.low === null ? null : inside(p.low), high: p.high === null ? null : inside(p.high) })).sort((a, b) => a.x - b.x)
    return { name, index, points, label: null as Series['label'] }
  })
  if (direct) {
    const ends = apart(series.map(({ points }) => points[points.length - 1].y), 18, box.y + 6, box.y + box.h - 4)
    series.forEach((line, i) => (line.label = { x: box.x + box.w + 8, y: ends[i] }))
  }
  return {
    width,
    height,
    box,
    xTicks: xValues.map((v) => ({ at: px(v), label: say(v, false) })),
    yTicks: yValues.map((v, i) => ({ at: py(v), label: yLabels[i] })),
    series,
    mark: spec.mark ? { y: py(spec.mark.at), label: spec.mark.label } : null,
    dense: series.some(({ points }) => points.length > 14),
  }
}

export type DotsPlot = { width: number; height: number; box: { x: number; y: number; w: number; h: number }; ticks: Tick[]; rows: { name: string; y: number; labelY: number; labelX: number }[]; series: Series[]; mark: { x: number; label: string | null } | null; above: boolean }

/** One row for each thing, its value along the scale. On a narrow page the names stand above their rows. */
export function dotsPlot(spec: ChartSpec, width: number, above: boolean): DotsPlot {
  const [names, places] = [seriesOf(spec.points), placesOf(spec.points)]
  const pitch = above ? 24 + names.length * 13 : 14 + names.length * 13
  const left = above ? 4 : Math.max(...places.map(widthOf)) + 18
  const box = { x: left, y: 8, w: width - left - 28, h: places.length * pitch }
  const [v0, v1] = range(spec)
  const px = (v: number) => box.x + ((v - v0) / (v1 - v0)) * box.w
  const rows = places.map((name, i) => ({ name, y: box.y + i * pitch, labelY: above ? box.y + i * pitch + 14 : box.y + i * pitch + pitch / 2 + 4.5, labelX: above ? box.x : left - 14 }))
  const series = names.map((name, index) => ({
    name,
    index,
    label: null,
    points: spec.points.filter((p) => p.series === name).map((p) => {
      const top = rows[places.indexOf(p.x)].y + (above ? 26 : 13.5)
      return { x: px(p.y), y: top + index * 13, low: p.low === null ? null : px(p.low), high: p.high === null ? null : px(p.high) }
    }),
  }))
  const ticks = evenTicks(v0, v1, width > 500 ? 7 : 5)
  return { width, height: box.y + box.h + 30, box, ticks: ticks.map((v) => ({ at: px(v), label: say(v, spec.percent) })), rows, series, mark: spec.mark ? { x: px(spec.mark.at), label: spec.mark.label } : null, above }
}

export type CellsPlot = { width: number; height: number; left: number; columns: { name: string; x: number }[]; rows: { name: string; y: number }[]; cells: { x: number; y: number; w: number; h: number; share: number; text: string }[] }

export function cellsPlot(spec: ChartSpec, width: number): CellsPlot {
  const [names, places] = [seriesOf(spec.points), placesOf(spec.points)]
  const left = Math.max(...names.map(widthOf)) + 12
  const w = (width - left) / places.length
  const h = width > 500 ? 32 : 28
  const values = spec.points.map(({ y }) => y)
  const [low, high] = [spec.from ?? Math.min(...values), spec.to ?? Math.max(...values)]
  return {
    width,
    height: 26 + names.length * h,
    left,
    columns: places.map((name, i) => ({ name, x: left + (i + 0.5) * w })),
    rows: names.map((name, i) => ({ name, y: 26 + (i + 0.5) * h })),
    cells: spec.points.map((p) => ({ x: left + places.indexOf(p.x) * w, y: 26 + names.indexOf(p.series) * h, w, h, share: Math.min(1, Math.max(0, (p.y - low) / (high - low || 1))), text: spec.percent ? say(p.y, true, 0).replace('%', '') : say(p.y, false) })),
  }
}
