import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { chartErrors, parseChart } from '@/content/chart-text'
import { DIAGRAMS } from '@/content/diagram-names'
import { mathErrors, mathPieces, toMathml } from '@/content/maths'
import { missingForPublication, shortReference } from '@/content/research'
import { apart, cellsPlot, type ChartSpec, dotsPlot, evenTicks, linesPlot, logTicks, say } from '@/figures/chart'
import { Diagram } from '@/figures/diagrams'

// ADR-0051: a chart is drawn from the rows of an experiment's own output, a
// formula from TeX, and a publication says what it still lacks.

const LINES = 'series, x, y, low, high\nLong name of a line, 1, 0.5, 0.4, 0.6\nLong name of a line, 10, 0.55\nLong name of a line, 100, 0.8, 0.7, 1.6\nB, 1, 0.5\nB, 100, 0.51'
const spec = (data: string, more: Partial<ChartSpec> = {}): ChartSpec => ({ kind: 'lines', log: false, percent: false, from: null, to: null, mark: null, points: parseChart(data) ?? [], ...more })

describe('the rows of a chart', () => {
  it('are read with or without a first line of names, and keep missing intervals missing', () => {
    const points = parseChart(LINES)
    expect(points).toHaveLength(5)
    expect(points?.[0]).toEqual({ series: 'Long name of a line', x: '1', y: 0.5, low: 0.4, high: 0.6 })
    expect(points?.[1]).toMatchObject({ low: null, high: null })
  })
  it('are refused with a reason when a value is not a number', () => {
    expect(chartErrors('A, 1, two\nA, 2, 3', 'dots')).toMatch(/must be numbers/)
    expect(chartErrors('A, 1, 2', 'dots')).toMatch(/at least two lines/)
    expect(chartErrors('A, first, 2\nA, second, 3', 'lines')).toMatch(/x must be a number/)
    expect(chartErrors('A, first, 2\nA, second, 3', 'dots')).toBeNull()
  })
})

describe('the geometry of a chart', () => {
  it('chooses round steps', () => {
    expect(evenTicks(0, 1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1])
    expect(logTicks(1, 1000)).toEqual([1, 2, 5, 10, 20, 50, 100, 200, 500, 1000])
    expect(logTicks(10, 100000)).toEqual([10, 100, 1000, 10000, 100000])
  })
  it('says numbers the way a reader expects them', () => {
    expect([say(0.832, true), say(0.5, true), say(10000, false), say(0.05, false)]).toEqual(['83.2%', '50%', '10,000', '0.05'])
  })
  it('keeps every point, interval and label inside its frame', () => {
    const plot = linesPlot(spec(LINES, { log: true, from: 0, to: 1, mark: { at: 0.5, label: 'Half' } }), 720, 330, true)
    const [top, bottom] = [plot.box.y - 0.01, plot.box.y + plot.box.h + 0.01]
    for (const { points, label } of plot.series) {
      for (const point of points) for (const y of [point.y, point.low ?? point.y, point.high ?? point.y]) expect(y >= top && y <= bottom, String(y)).toBe(true)
      expect(label && label.x < 720).toBe(true)
    }
    // The end of the scale is named, and no two names touch.
    expect(plot.xTicks[plot.xTicks.length - 1].label).toBe('100')
  })
  it('moves the names at the ends of lines apart', () => {
    const placed = apart([100, 101, 102, 40], 18, 0, 300)
    const sorted = [...placed].sort((a, b) => a - b)
    for (let i = 1; i < sorted.length; i += 1) expect(sorted[i] - sorted[i - 1]).toBeGreaterThanOrEqual(17.9)
  })
  it('gives each thing a row, and each pair a cell', () => {
    const data = 'A, One, 1\nA, Two, 2\nB, One, 3\nB, Two, 4'
    const dots = dotsPlot(spec(data, { kind: 'dots' }), 350, true)
    expect(dots.rows.map(({ name }) => name)).toEqual(['One', 'Two'])
    const cells = cellsPlot(spec(data, { kind: 'cells' }), 350)
    expect(cells.cells).toHaveLength(4)
    expect(cells.cells.map(({ share }) => share)).toEqual([0, 1 / 3, 2 / 3, 1])
  })
})

describe('technical diagrams', () => {
  it.each(DIAGRAMS.map(({ key }) => key))('%s is drawn, and says in words what it shows', (key) => {
    const html = renderToStaticMarkup(<Diagram name={key} />)
    expect(html).toMatch(/<svg|<ol/)
    expect(html).not.toMatch(/\sstyle="|<script/)
    expect(html.replace(/<[^>]+>/g, ' ').split(/\s+/).length).toBeGreaterThan(15)
  })
})

describe('formulas', () => {
  it('become MathML, which needs no script and no picture', () => {
    expect(toMathml('x^2 + \\frac{1}{n}', true)).toMatch(/^<math[^>]*display="block"/)
    expect(toMathml('x_t')).not.toMatch(/<script|onerror|javascript:/i)
  })
  it('say why they cannot be read', () => {
    expect(mathErrors('\\frac{1}{')).toBeTruthy()
    expect(mathErrors('a + b')).toBeNull()
  })
  it('are found between dollar signs, and a price is left alone', () => {
    expect(mathPieces('With $h=50$, days').map(({ math }) => math)).toEqual([false, true, false])
    expect(mathPieces('It costs $5 a month').some(({ math }) => math)).toBe(false)
  })
})

describe('a publication', () => {
  const whole = { kind: 'investigation', abstract: 'a', question: 'q', dataSource: 'd', limitations: ['l'], reproduce: 'r', references: [{ authors: 'A', title: 'T' }], reviewed: true }
  it('needs its data, its limits, a way to repeat it, references, and its owner’s reading', () => {
    expect(missingForPublication(whole)).toEqual([])
    expect(missingForPublication({ kind: 'investigation' })).toHaveLength(7)
    expect(missingForPublication({ ...whole, reviewed: false })).toEqual([expect.stringMatching(/your own reading/)])
  })
  it('that reports no result needs less, and still needs to be read', () => {
    expect(missingForPublication({ kind: 'proposal', abstract: 'a' })).toHaveLength(1)
  })
  it('names a reference the short way', () => {
    expect(shortReference({ authors: 'Kaufman, S., Rosset, S., & Perlich, C.', year: 2011 })).toContain('Kaufman')
  })
})
