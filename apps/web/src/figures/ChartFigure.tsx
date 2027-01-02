import type { ReactNode } from 'react'

import type { PublicChart } from '@/server/public-data'

import { cellsPlot, dotsPlot, linesPlot, placesOf, say, seriesOf } from './chart'
import styles from './figures.module.css'

// One hand for every chart of the site: near-black on paper, thin rules,
// words in the interface's own type. A line is told from another by its
// pattern, its mark and its name.

const DASHES = [undefined, '9 5', '2 5', '12 4 2 4', '5 3', '1 3']

function Mark({ x, y, index }: { x: number; y: number; index: number }) {
  const at = (n: number) => Number(n.toFixed(2))
  const [cx, cy] = [at(x), at(y)]
  switch (index % 6) {
    case 0:
      return <circle cx={cx} cy={cy} r={4} className={styles.full} />
    case 1:
      return <circle cx={cx} cy={cy} r={3.6} className={styles.open} />
    case 2:
      return <rect x={at(cx - 3.6)} y={at(cy - 3.6)} width={7.2} height={7.2} className={styles.full} />
    case 3:
      return <rect x={at(cx - 3.3)} y={at(cy - 3.3)} width={6.6} height={6.6} className={styles.open} />
    case 4:
      return <path d={`M${cx} ${at(cy - 4.6)}L${at(cx + 4.4)} ${at(cy + 3.4)}H${at(cx - 4.4)}Z`} className={styles.full} />
    default:
      return <path d={`M${cx} ${at(cy - 4.6)}L${at(cx + 4.4)} ${at(cy + 3.4)}H${at(cx - 4.4)}Z`} className={styles.open} />
  }
}

const path = (points: { x: number; y: number }[]) => points.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

/** The highest point of a line (the smallest distance from the top). It keeps its mark where others are left out. */
const peak = (points: { y: number }[]) => points.reduce((top, { y }, i) => (y < points[top].y ? i : top), 0)

function band(points: { x: number; low: number | null; high: number | null }[]): string | null {
  const sure = points.filter((p) => p.low !== null && p.high !== null)
  if (sure.length < 2) return null
  return `${path(sure.map((p) => ({ x: p.x, y: p.high as number })))}${path([...sure].reverse().map((p) => ({ x: p.x, y: p.low as number }))).replace('M', 'L')}Z`
}

function Key({ names, lines }: { names: string[]; lines: boolean }) {
  return (
    <ul className={styles.key}>
      {names.map((name, index) => (
        <li key={name}>
          <svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true">
            {lines ? <path d="M1 6H29" className={styles.line} strokeDasharray={DASHES[index % 6]} /> : null}
            <Mark x={15} y={6} index={index} />
          </svg>
          {name}
        </li>
      ))}
    </ul>
  )
}

function Lines({ chart, width, height, direct }: { chart: PublicChart; width: number; height: number; direct: boolean }) {
  const plot = linesPlot(chart, width, height, direct)
  const { box } = plot
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={styles.plot} aria-hidden="true">
      {plot.yTicks.map((tick) => (
        <g key={tick.label}>
          <path d={`M${box.x} ${tick.at.toFixed(1)}H${box.x + box.w}`} className={styles.grid} />
          <text x={box.x - 8} y={tick.at + 5} textAnchor="end" className={styles.tick}>
            {tick.label}
          </text>
        </g>
      ))}
      {plot.xTicks.map((tick) => (
        <g key={tick.label}>
          <path d={`M${tick.at.toFixed(1)} ${box.y + box.h}v5`} className={styles.axis} />
          <text x={tick.at} y={box.y + box.h + 20} textAnchor="middle" className={styles.tick}>
            {tick.label}
          </text>
        </g>
      ))}
      <path d={`M${box.x} ${box.y + box.h}H${box.x + box.w}`} className={styles.axis} />
      {plot.mark ? (
        <g>
          <path d={`M${box.x} ${plot.mark.y.toFixed(1)}H${box.x + box.w}`} className={styles.reference} />
          {plot.mark.label ? (
            <text x={box.x + box.w - 4} y={plot.mark.y - 7} textAnchor="end" className={styles.note}>
              {plot.mark.label}
            </text>
          ) : null}
        </g>
      ) : null}
      {plot.series.map((line) => {
        const area = band(line.points)
        return area ? <path key={line.name} d={area} className={styles.band} /> : null
      })}
      {plot.series.map((line) => (
        <g key={line.name}>
          <path d={path(line.points)} className={styles.line} strokeDasharray={DASHES[line.index % 6]} />
          {line.points.map((point, i) => (plot.dense && i % 3 !== line.index % 3 && i !== peak(line.points) ? null : <Mark key={i} x={point.x} y={point.y} index={line.index} />))}
          {line.label ? (
            <text x={line.label.x} y={line.label.y + 4.5} className={styles.name}>
              {line.name}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  )
}

function Dots({ chart, width, above }: { chart: PublicChart; width: number; above: boolean }) {
  const plot = dotsPlot(chart, width, above)
  const { box } = plot
  const foot = box.y + box.h
  return (
    <svg viewBox={`0 0 ${width} ${plot.height}`} className={styles.plot} aria-hidden="true">
      {plot.ticks.map((tick) => (
        <g key={tick.label}>
          <path d={`M${tick.at.toFixed(1)} ${box.y}V${foot}`} className={styles.grid} />
          <text x={tick.at} y={foot + 19} textAnchor="middle" className={styles.tick}>
            {tick.label}
          </text>
        </g>
      ))}
      {plot.rows.map((row) => (
        <g key={row.name}>
          <path d={`M0 ${row.y.toFixed(1)}H${width}`} className={styles.grid} />
          <text x={row.labelX} y={row.labelY} textAnchor={above ? 'start' : 'end'} className={styles.name}>
            {row.name}
          </text>
        </g>
      ))}
      <path d={`M0 ${foot}H${width}`} className={styles.axis} />
      {plot.mark ? <path d={`M${plot.mark.x.toFixed(1)} ${box.y}V${foot}`} className={styles.reference} /> : null}
      {plot.series.map((line) =>
        line.points.map((point, i) => (
          <g key={`${line.name}-${i}`}>
            {point.low !== null && point.high !== null ? <path d={`M${point.low.toFixed(1)} ${point.y.toFixed(1)}H${point.high.toFixed(1)}`} className={styles.interval} /> : null}
            <Mark x={point.x} y={point.y} index={line.index} />
          </g>
        )),
      )}
    </svg>
  )
}

const TINTS = [0, 0.06, 0.14, 0.24, 0.36, 0.5, 0.66, 0.82, 1]

function Cells({ chart, width }: { chart: PublicChart; width: number }) {
  const plot = cellsPlot(chart, width)
  return (
    <svg viewBox={`0 0 ${width} ${plot.height}`} className={width > 500 ? styles.plot : `${styles.plot} ${styles.tight}`} aria-hidden="true">
      {plot.columns.map((column) => (
        <text key={column.name} x={column.x} y={17} textAnchor="middle" className={styles.tick}>
          {column.name}
        </text>
      ))}
      {plot.cells.map((cell) => {
        const tint = TINTS[Math.round(cell.share * (TINTS.length - 1))]
        return (
          <g key={`${cell.x}-${cell.y}`}>
            <rect x={cell.x + 1} y={cell.y + 1} width={cell.w - 2} height={cell.h - 2} className={styles.cell} fillOpacity={tint} />
            <text x={cell.x + cell.w / 2} y={cell.y + cell.h / 2 + 4.5} textAnchor="middle" className={tint > 0.45 ? styles.onCell : tint > 0.1 ? styles.name : styles.tick}>
              {cell.text}
            </text>
          </g>
        )
      })}
      {plot.rows.map((row) => (
        <text key={row.name} x={plot.left - 12} y={row.y + 4.5} textAnchor="end" className={styles.name}>
          {row.name}
        </text>
      ))}
    </svg>
  )
}

/** The chart itself, once for a wide page and once for a phone: the words keep their size on both. */
export function ChartPlot({ chart, bare = false, large = false }: { chart: PublicChart; /** In a list: smaller, and without the names of its scales. */ bare?: boolean; /** The first of a list, with more room. */ large?: boolean }) {
  const names = seriesOf(chart.points)
  const several = names.length > 1
  // Drawn close to the size it is shown at, so that its words are never smaller than the page’s own labels.
  const width = bare && !large ? 540 : 680
  const wide = chart.kind === 'lines' ? <Lines chart={chart} width={width} height={bare ? 270 : 330} direct={several} /> : chart.kind === 'dots' ? <Dots chart={chart} width={width} above={false} /> : <Cells chart={chart} width={width} />
  const narrow = chart.kind === 'lines' ? <Lines chart={chart} width={326} height={270} direct={false} /> : chart.kind === 'dots' ? <Dots chart={chart} width={326} above /> : <Cells chart={chart} width={326} />
  const keyed = several && chart.kind !== 'cells'
  return (
    <div className={bare && !large ? `${styles.chart} ${styles.small}` : styles.chart}>
      {bare ? null : <p className={styles.scale}>
          {chart.yLabel}
          {/* The cells of a grid leave out the sign, so the scale has it. */}
          {chart.kind === 'cells' && chart.percent ? ', in %' : ''}
        </p>}
      <div className={styles.wide}>
        {keyed && chart.kind === 'dots' ? <Key names={names} lines={false} /> : null}
        {wide}
      </div>
      <div className={styles.narrow}>
        {keyed ? <Key names={names} lines={chart.kind === 'lines'} /> : null}
        {narrow}
      </div>
      {bare ? null : <p className={`${styles.scale} ${styles.across}`}>{chart.xLabel}</p>}
    </div>
  )
}

/** The same numbers as a table: for a screen reader, for copying, and for whoever wants to check. */
export function ChartNumbers({ chart, number }: { chart: PublicChart; number?: number }) {
  const names = seriesOf(chart.points)
  const places = placesOf(chart.points)
  const cell = (series: string, x: string): ReactNode => {
    const point = chart.points.find((p) => p.series === series && p.x === x)
    if (!point) return ''
    const value = say(point.y, chart.percent, chart.percent ? 1 : undefined)
    return point.low === null || point.high === null ? value : `${value} (${say(point.low, chart.percent, chart.percent ? 1 : undefined)} to ${say(point.high, chart.percent, chart.percent ? 1 : undefined)})`
  }
  return (
    <details className={styles.numbers}>
      <summary>The numbers behind this figure</summary>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it scrolls on a phone, so the keyboard has to reach it */}
      <div className={styles.numbersTable} role="region" aria-label={number ? `Numbers of figure ${number}` : 'Numbers of this figure'} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">{chart.xLabel}</th>
              {names.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {places.map((x) => (
              <tr key={x}>
                <th scope="row">{chart.kind === 'lines' ? say(Number(x), false) : x}</th>
                {names.map((name) => (
                  <td key={name}>{cell(name, x)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Read from {chart.source}.</p>
    </details>
  )
}

/** A figure with its number, its sentence, its chart, what a reader needs to know, and its numbers. */
export function ChartFigure({ chart, number, id }: { chart: PublicChart; number?: number; id?: string }) {
  return (
    <figure className={styles.figure} id={id}>
      <ChartPlot chart={chart} />
      <figcaption>
        <b>
          {number ? `Figure ${number}. ` : ''}
          {chart.title}
        </b>
        {chart.caption ? ` ${chart.caption}` : ''}
      </figcaption>
      <ChartNumbers chart={chart} number={number} />
    </figure>
  )
}
