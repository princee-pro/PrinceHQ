import { crowd, GRID, shade, walk } from '../../../public/enhance/walk-model.js'

import type { ExhibitProps } from '../heading'
import { Lab } from './Lab'
import styles from './labs.module.css'

const FIRST = { explore: 0.1, expects: 0, near: 1, seed: 7 }
export const WALKERS = 40
const SIZE = 64
const middle = (cell: number) => ({ x: (cell % GRID.columns) * SIZE + SIZE / 2, y: Math.floor(cell / GRID.columns) * SIZE + SIZE / 2 })

/** The grid of the exploration experiment, with the reader's own settings. */
export function ExploreGrid({ headingLevel }: ExhibitProps = {}) {
  const one = walk(FIRST)
  const all = crowd(FIRST, WALKERS)
  const most = Math.max(...one.visits)
  return (
    <Lab
      name="explore-grid"
      headingLevel={headingLevel}
      title="Teach a walker to explore"
      intro="A walker starts on the left. A small reward is four steps away, a large one is ten steps away at the other corner. It learns from 500 walks, and you decide how it learns."
      basis="This is the experiment’s own model, running in your browser. The world is invented."
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox={`-2 -2 ${GRID.columns * SIZE + 4} ${GRID.rows * SIZE + 4}`} aria-hidden="true" focusable="false">
            <g data-cells="">
              {one.visits.map((visits, cell) => (
                <rect key={cell} className={styles.cell} data-shade={shade(visits, most)} x={(cell % GRID.columns) * SIZE + 1} y={Math.floor(cell / GRID.columns) * SIZE + 1} width={SIZE - 2} height={SIZE - 2} />
              ))}
            </g>
            <polyline className={styles.way} data-way="" points={one.way.map((cell) => `${middle(cell).x},${middle(cell).y}`).join(' ')} />
            <circle className={styles.walker} cx={middle(GRID.start).x} cy={middle(GRID.start).y} r="9" />
            <text className={styles.onCell} x={middle(GRID.near).x} y={middle(GRID.near).y + 5} textAnchor="middle" data-near="">
              +{FIRST.near}
            </text>
            <text className={styles.onCell} x={middle(GRID.far).x} y={middle(GRID.far).y + 5} textAnchor="middle">
              +{GRID.farReward}
            </text>
          </svg>
          <p className={styles.basis}>The darker a square, the more often one walker stood on it while it learned. The line is the way it takes afterwards.</p>
        </div>
        <div className={`${styles.side} ${styles.first}`}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Random steps: <b data-explore-out="">{Math.round(FIRST.explore * 100)} in 100</b>
            </span>
            <input type="range" min={0} max={100} step={5} defaultValue={FIRST.explore * 100} data-explore="" />
          </label>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              What it expects from a move it has never tried: <b data-expects-out="">{FIRST.expects}</b>
            </span>
            <input type="range" min={0} max={10} step={1} defaultValue={FIRST.expects} data-expects="" />
          </label>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              The small reward: <b data-near-out="">{FIRST.near}</b>
            </span>
            <input type="range" min={1} max={5} step={1} defaultValue={FIRST.near} data-near-in="" />
          </label>
          <div className={`${styles.buttons} ${styles.needsScript}`}>
            <button type="button" className={styles.button} data-again="">
              Another walker
            </button>
          </div>
          <p className={styles.says} role="status" data-says="">
            Of {all.count} walkers with these settings, {all.found === 0 ? 'none' : all.found} learned the way to the large reward. On average a walk earned {all.earned.toFixed(1)} while learning.
          </p>
        </div>
      </div>
    </Lab>
  )
}
