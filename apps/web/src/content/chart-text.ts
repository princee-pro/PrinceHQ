// Charts written as plain rows (ADR-0051): "series, x, y, low, high", one
// point per line. They come straight from an experiment's output file, can be
// read and corrected in the Control Room, and are shown to a visitor as a
// table under every chart.

export const CHART_KINDS = [
  { value: 'lines', label: 'Lines: a value that changes along a scale' },
  { value: 'dots', label: 'Dots: a value for each of several things' },
  { value: 'cells', label: 'Cells: a value for each pair of things' },
] as const
export type ChartKind = (typeof CHART_KINDS)[number]['value']

export type ChartPoint = { series: string; x: string; y: number; low: number | null; high: number | null }

const isNumber = (value: string) => value !== '' && Number.isFinite(Number(value))

export function parseChart(value: unknown): ChartPoint[] | null {
  if (typeof value !== 'string') return null
  const lines = value.split('\n').map((line) => line.trim()).filter(Boolean)
  const body = /^series\s*,/i.test(lines[0] ?? '') ? lines.slice(1) : lines
  if (body.length < 2) return null
  const points: ChartPoint[] = []
  for (const line of body) {
    const [series, x, y, low = '', high = ''] = line.split(',').map((cell) => cell.trim())
    if (!series || !x || !isNumber(y ?? '')) return null
    if ((low !== '' && !isNumber(low)) || (high !== '' && !isNumber(high))) return null
    points.push({ series, x, y: Number(y), low: low === '' ? null : Number(low), high: high === '' ? null : Number(high) })
  }
  return points
}

export function chartErrors(value: unknown, kind: unknown): string | null {
  const points = parseChart(value)
  if (!points) return 'Write at least two lines of “series, x, y, low, high”. Only y, low and high must be numbers; low and high may be left out. A name may not contain a comma.'
  if (kind === 'lines' && points.some(({ x }) => !isNumber(x))) return 'In a chart of lines, x must be a number.'
  return null
}
