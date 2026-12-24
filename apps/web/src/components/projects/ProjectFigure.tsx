import type { ReactNode } from 'react'

import { PROJECT_FIGURES, type ProjectFigureKey } from '@/content/project-figures'

import styles from './projects.module.css'

// One drawing per project (ADR-0019): each draws the idea its project turns
// on, on the same 320 by 200 sheet. `line` is the ink, `soft` the setting,
// `mark` the point. They are illustrations, never data.

const L = styles.line
const S = styles.soft
const M = styles.mark
const F = styles.fill

const range = (count: number) => Array.from({ length: count }, (_, index) => index)

/** A numbered part of a drawing: the project's page explains each one (FIGURE_PARTS). */
const Part = ({ n, children }: { n: 1 | 2 | 3 | 4; children: ReactNode }) => <g data-part={n}>{children}</g>

const arrow = (x: number, y: number, angle: number, className = L) => (
  <path className={className} d="M-6 -4L0 0L-6 4" transform={`translate(${x} ${y}) rotate(${angle})`} />
)

const DRAWINGS: Record<ProjectFigureKey, () => ReactNode> = {
  // A field of households; four are asked, and each stands for those around it.
  'survey-weights': () => {
    const asked = [
      [3, 2, 44],
      [9, 5, 30],
      [13, 2, 22],
      [5, 6, 18],
    ] as const
    return (
      <>
        <Part n={1}>{range(9).flatMap((row) => range(16).map((column) => <circle key={`${row}-${column}`} className={styles.softFill} cx={25 + column * 18} cy={20 + row * 20} r="1.8" />))}</Part>
        <Part n={3}>
          {asked.map(([column, row, r]) => (
            <circle key={`${column}-${row}`} className={L} cx={25 + column * 18} cy={20 + row * 20} r={r} />
          ))}
        </Part>
        <Part n={2}>
          {asked.map(([column, row]) => (
            <circle key={`${column}-${row}`} className={F} cx={25 + column * 18} cy={20 + row * 20} r="4" />
          ))}
        </Part>
      </>
    )
  },
  // Weekly prices. Where nobody reported, nothing is drawn.
  'price-gaps': () => {
    const weeks = [118, 112, 114, 104, 106, 98, null, null, 90, 94, 84, 60, 82, 78, null, 70, 72, 62, 64, 54]
    const x = (index: number) => 20 + index * 14.7
    return (
      <>
        {weeks.map((value, index) => (value === null ? null : <path key={index} className={S} d={`M${x(index)} 172V166`} />))}
        <Part n={2}>{weeks.map((value, index) => (value === null ? <path key={index} className={styles.dash} d={`M${x(index)} 172V40`} /> : null))}</Part>
        <Part n={1}>
          {weeks.map((value, index) => {
            const next = weeks[index + 1]
            return value === null || next === null || next === undefined ? null : <path key={index} className={L} d={`M${x(index)} ${value}L${x(index + 1)} ${next}`} />
          })}
          {weeks.map((value, index) => (value === null || index === 11 ? null : <circle key={index} className={styles.ink} cx={x(index)} cy={value} r="2" />))}
        </Part>
        <Part n={3}>
          <circle className={F} cx={x(11)} cy="60" r="4" />
          <circle className={M} cx={x(11)} cy="60" r="12" />
        </Part>
      </>
    )
  },
  counterfactual: () => (
    <>
      <path className={S} d="M20 172H300" />
      <Part n={1}>
        <path className={S} d="M150 28V172" />
        <circle className={F} cx="150" cy="120" r="4" />
      </Part>
      <Part n={2}>
        <path className={L} d="M20 140C60 132 90 134 150 120C200 106 240 74 300 52" />
      </Part>
      <Part n={3}>
        <path className={styles.dashInk} d="M150 120C200 110 240 108 300 102" />
      </Part>
      <Part n={4}>
        <path className={M} d="M300 56V98M294 56H306M294 98H306" />
      </Part>
    </>
  ),
  'forecast-fan': () => (
    <>
      <path className={S} d="M20 172H300M168 28V172" />
      <Part n={1}>
        <path className={L} d="M20 124L38 110L56 128L74 104L92 112L110 90L128 102L148 84L168 96" />
      </Part>
      <Part n={3}>{[16, 34, 54].map((spread) => (
        <path key={spread} className={S} d={`M168 96C210 ${88 - spread * 0.5} 250 ${84 - spread} 300 ${80 - spread}M168 96C210 ${98 + spread * 0.4} 250 ${92 + spread} 300 ${84 + spread}`} />
      ))}</Part>
      <Part n={2}>
        <path className={M} d="M168 96C210 92 250 88 300 82" />
        <circle className={F} cx="168" cy="96" r="4" />
      </Part>
    </>
  ),
  storefront: () => {
    const screen = (n: 1 | 2 | 3, x: number, y: number, width: number, height: number, columns: number, rows: number) => {
      const gap = 5
      const w = (width - gap * (columns + 1)) / columns
      const h = (height - 14 - gap * (rows + 1)) / rows
      return (
        <Part key={x} n={n}>
          <rect className={L} x={x} y={y} width={width} height={height} />
          <path className={S} d={`M${x} ${y + 12}H${x + width}`} />
          {range(rows).flatMap((row) =>
            range(columns).map((column) => (
              <rect key={`${row}-${column}`} className={row === 0 && column === 1 % columns ? M : S} x={x + gap + column * (w + gap)} y={y + 14 + gap + row * (h + gap)} width={w} height={h} />
            )),
          )}
        </Part>
      )
    }
    return [screen(3, 20, 30, 146, 142, 4, 3), screen(2, 184, 48, 74, 124, 2, 3), screen(1, 274, 76, 30, 96, 1, 3)]
  },
  'brick-course': () => (
    <>
      {range(6).flatMap((row) =>
        range(6).map((column) => {
          const x = 16 + column * 50 - (row % 2) * 25
          const y = 150 - row * 24
          const width = 46
          const left = Math.max(x, 16)
          const right = Math.min(x + width, 304)
          if (right - left < 8 || row + column > 7 - (row > 3 ? 1 : 0)) return null
          const state = row < 2 ? 'laid' : row < 4 ? 'review' : 'draft'
          return (
            <Part key={`${row}-${column}`} n={state === 'draft' ? 1 : state === 'review' ? 2 : 3}>
              <rect className={state === 'draft' ? styles.dash : L} x={left} y={y} width={right - left} height="20" />
              {state === 'laid' ? <rect className={styles.softFill} x={left} y={y} width={right - left} height="20" /> : null}
              {state === 'review' ? <path className={S} d={`M${left + 4} ${y + 20}L${left + 14} ${y}M${left + 16} ${y + 20}L${left + 26} ${y}`} /> : null}
            </Part>
          )
        }),
      )}
      <Part n={4}>
        <path className={M} d="M16 122H304" />
      </Part>
    </>
  ),
  'state-machine': () => (
    <>
      {[
        [40, 100],
        [120, 60],
        [120, 146],
        [206, 100],
        [284, 100],
      ].map(([cx, cy], index) => (
        <circle key={index} className={index === 4 ? M : L} cx={cx} cy={cy} r="17" />
      ))}
      <circle className={M} cx="284" cy="100" r="11" />
      <Part n={1}>
        <path className={L} d="M55 91L103 67M136 67L190 91M223 100H266" />
        {arrow(103, 67, -26)}
        {arrow(190, 91, 24)}
        {arrow(266, 100, 0)}
      </Part>
      <Part n={2}>
        <path className={L} d="M112 131C96 116 72 112 58 106M194 113C178 128 156 138 137 143" />
        {arrow(58, 106, 202)}
        {arrow(137, 143, 165)}
      </Part>
      <Part n={3}>
        <path className={styles.dash} d="M48 84C90 14 230 14 276 84" />
        <path className={M} d="M154 24L170 40M170 24L154 40" />
      </Part>
    </>
  ),
  'cited-claim': () => (
    <>
      <Part n={1}>
        <path className={M} d="M36 48H284" strokeWidth="5" />
      </Part>
      <Part n={2}>
        <path className={L} d="M72 52V112M160 52V112" />
      </Part>
      <Part n={3}>
        <path className={styles.dash} d="M248 52V112" />
      </Part>
      {[72, 160, 248].map((x, index) => (
        <Part key={x} n={index === 2 ? 3 : 2}>
          <path className={index === 2 ? styles.dash : L} d={`M${x - 32} 112H${x + 32}`} />
          {range(4).map((line) => (
            <path key={line} className={S} d={`M${x - 32} ${126 + line * 13}H${x + 32 - (line === 3 ? 26 : line * 5)}`} />
          ))}
          {index < 2 ? <circle className={F} cx={x} cy="52" r="4" /> : null}
        </Part>
      ))}
    </>
  ),
  'marked-page': () => (
    <>
      <path className={L} d="M36 20H140L164 44V180H36ZM140 20V44H164" />
      {range(9).map((line) => (
        <path key={line} className={S} d={`M50 ${62 + line * 13}H${line % 3 === 2 ? 110 : 150}`} />
      ))}
      <Part n={1}>
        <rect className={L} x="46" y="55" width="66" height="14" />
        <rect className={L} x="84" y="94" width="70" height="14" />
      </Part>
      <Part n={2}>
        <path className={S} d="M112 62C160 62 180 56 212 56M154 101C176 101 186 100 212 100M100 153C150 153 176 146 212 146" />
      </Part>
      <Part n={3}>
        <rect className={M} x="46" y="146" width="54" height="14" />
      </Part>
      {[56, 100, 146].map((y, index) => (
        <Part key={y} n={index === 2 ? 3 : 1}>
          <path className={index === 2 ? M : L} d={`M212 ${y - 12}V${y + 12}`} />
          <path className={index === 2 ? styles.dash : L} d={`M222 ${y - 5}H288M222 ${y + 6}H262`} />
        </Part>
      ))}
    </>
  ),
  'odd-cell': () => (
    <>
      {range(6).flatMap((row) =>
        range(10).map((column) => {
          const x = 34 + column * 28
          const y = 30 + row * 28
          const odd = row === 3 && column === 6
          const cell = <rect className={odd ? M : S} x={x - 8} y={y - 8} width="16" height="16" transform={odd ? `rotate(24 ${x} ${y})` : undefined} />
          return (
            <Part key={`${row}-${column}`} n={odd ? 2 : 1}>
              {cell}
            </Part>
          )
        }),
      )}
      <Part n={3}>
        <circle className={L} cx="202" cy="114" r="24" />
        <path className={L} d="M219 131L248 160" />
      </Part>
    </>
  ),
  'two-tongues': () => (
    <>
      {range(5).map((line) => {
        const y = 40 + line * 30
        return (
          <g key={line}>
            <Part n={1}>
              <path className={line === 2 ? L : S} d={`M20 ${y}q10 -14 20 0t20 0t20 0C112 ${y} 122 100 144 100`} />
            </Part>
            <Part n={3}>
              <path className={line === 2 ? L : S} d={`M300 ${y}h-14v-10h-16v10h-14v-10h-16C214 ${y} 200 100 176 100`} />
            </Part>
          </g>
        )
      })}
      <Part n={2}>
        <circle className={M} cx="160" cy="100" r="16" />
        <circle className={F} cx="160" cy="100" r="4" />
      </Part>
    </>
  ),
  ledger: () => (
    <>
      <path className={S} d="M20 20V180M300 20V180" />
      {range(9).map((row) => {
        const y = 28 + row * 18
        const live = row > 4
        return (
          <Part key={row} n={live ? 3 : 1}>
            <path className={live ? L : styles.dash} d={`M34 ${y}H${[180, 150, 210, 164, 196, 220, 172, 204, 186][row]}`} />
            {live ? <path className={L} d={`M268 ${y - 3}L273 ${y + 3}L283 ${y - 7}`} /> : <circle className={S} cx="275" cy={y} r="4" />}
          </Part>
        )
      })}
      <Part n={2}>
        <path className={M} d="M20 109H300" />
      </Part>
    </>
  ),
  gate: () => (
    <>
      <Part n={1}>
        <path className={S} d="M20 60H92C120 60 118 100 144 100M20 140H92C120 140 118 100 144 100M20 100H144" />
      </Part>
      <Part n={2}>
        <path className={L} d="M160 40V160M176 40V160M152 40H184M152 160H184" />
        <path className={M} d="M144 100H192" />
        <circle className={F} cx="168" cy="100" r="6" />
      </Part>
      <Part n={3}>
        <path className={styles.dashInk} d="M192 100H292" />
        {arrow(296, 100, 0)}
      </Part>
      <Part n={4}>
        <path className={S} d="M150 116C130 172 60 176 30 152" />
        {arrow(30, 152, 218, S)}
      </Part>
    </>
  ),
  strata: () => (
    <>
      {range(7).map((layer) => {
        const y = 170 - layer * 22
        const wave = `M20 ${y}C70 ${y - 12 + layer * 2} 120 ${y + 8} 170 ${y - 3}S260 ${y - 14 + layer * 2} 300 ${y - 2}`
        return (
          <Part key={layer} n={layer < 2 ? 1 : layer === 2 ? 2 : 3}>
            <path className={layer < 2 ? L : layer === 2 ? M : layer < 5 ? S : styles.dash} d={wave} />
          </Part>
        )
      })}
      {range(27).map((index) => (
        <path key={index} className={S} d={`M${24 + index * 10.4} ${index % 2 ? 176 : 180}v-6`} />
      ))}
      <Part n={2}>
        <circle className={F} cx="300" cy="124" r="4" />
      </Part>
    </>
  ),
}

/**
 * The drawing that stands for a project. `caption` prints what it shows;
 * without one it is decoration. `bare` gives the shapes alone, to place
 * inside another drawing.
 */
export function ProjectFigure({ figure, caption = false, bare = false }: { figure: ProjectFigureKey; caption?: boolean; bare?: boolean }) {
  if (bare) return DRAWINGS[figure]()
  const idea = PROJECT_FIGURES.find((entry) => entry.value === figure)?.label ?? ''
  const drawing = (
    <svg className={styles.figure} viewBox="0 0 320 200" aria-hidden="true" focusable="false">
      {DRAWINGS[figure]()}
    </svg>
  )
  if (!caption) return drawing
  return (
    <figure className={styles.plate}>
      {drawing}
      <figcaption>{idea}.</figcaption>
    </figure>
  )
}
