import { EDGE, linePath, luckyBest, runningTotal, strategies, trades, TRADES, WEEKS } from '../../../public/enhance/models.js'
import type { ExhibitProps } from '../heading'
import { Lab } from './Lab'
import styles from './labs.module.css'

// The exhibits of the FXIL room (ADR-0021). Every price and every strategy is
// invented by a formula: no market data, no result.

const FILLS = { x: (index: number) => 40 + (index / TRADES) * 560, y: (value: number) => 150 - value * 2.2 }

/** The price nobody paid. */
export function FxilFills({ headingLevel }: ExhibitProps = {}) {
  const profits = trades()
  const spread = 1.2
  const middle = runningTotal(profits)
  const real = runningTotal(profits, spread)
  const { x, y } = FILLS
  return (
    <Lab
      name="fxil-fills"
      headingLevel={headingLevel}
      title="The price nobody paid"
      intro="Many backtests trade at the middle price, halfway between buyers and sellers. Nobody can. You buy at the higher price and sell at the lower one, every time. Set the distance and watch a good strategy."
      basis={`Forty invented trades that each earn ${EDGE} pips on average at the middle price. A pip is the usual smallest step of a currency price.`}
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 300" aria-hidden="true" focusable="false">
            <path className={styles.quiet} d={`M40 ${y(0)}H600`} />
            <path className={styles.dash} d={linePath(middle, FILLS)} />
            <path className={styles.mark} data-line="" d={linePath(real, FILLS)} />
            <text className={styles.textQuiet} x="600" y={y(Math.max(...middle)) - 14} textAnchor="end">
              at the middle price
            </text>
            <text className={styles.textQuiet} x="40" y={y(0) + 5} textAnchor="end">
              0{'\u00a0\u00a0'}
            </text>
            <circle className={styles.fillMark} data-dot="" cx={x(TRADES)} cy={y(real[TRADES]).toFixed(1)} r="5" />
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Between buying and selling: <b data-out="">{spread.toFixed(1)}</b> pips
            </span>
            <input type="range" min={0} max={3} step={0.1} defaultValue={spread} data-in="" />
          </label>
          <label className={`${styles.choice} ${styles.needsScript}`}>
            <input type="checkbox" data-slip="" />
            <span>Add 0.3 pips for arriving late</span>
          </label>
          <p className={styles.says} role="status" data-says="">
            At the middle price: {(TRADES * EDGE).toFixed(0)} pips earned. At the prices one can really get: {Math.abs(TRADES * (EDGE - spread)).toFixed(0)} pips lost. It is the same strategy.
          </p>
        </div>
      </div>
    </Lab>
  )
}

export const OVERFIT = {
  x: (week: number) => 30 + (week / (WEEKS.shown + WEEKS.kept)) * 580,
  y: (value: number) => 160 - value * 4.4,
}
const FIRST_SEED = 12
const FIRST_COUNT = 50

/** Pick the best of fifty strategies, then watch it on the weeks set aside. */
export function FxilOverfit({ headingLevel }: ExhibitProps = {}) {
  const lines = strategies(FIRST_COUNT, FIRST_SEED).map((returns) => runningTotal(returns))
  const best = lines.reduce((top, line, index) => (line[WEEKS.shown] > lines[top][WEEKS.shown] ? index : top), 0)
  return (
    <Lab
      name="fxil-overfit"
      headingLevel={headingLevel}
      title="The best of fifty"
      intro="Here are fifty strategies over eighteen months. Pick the one you would trust with money, in the drawing or with the buttons. Then see what it does in the six months that were set aside before anyone looked."
      basis="Every strategy is pure chance: a coin thrown each week. None has any skill, so any skill you see is yours."
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg className={styles.pick} viewBox="0 0 640 330" aria-hidden="true" focusable="false" data-plot="">
            <path className={styles.quiet} d={`M30 ${OVERFIT.y(0)}H610`} />
            <rect className={styles.fillQuiet} data-cover="" x={OVERFIT.x(WEEKS.shown)} y="10" width={OVERFIT.x(WEEKS.shown + WEEKS.kept) - OVERFIT.x(WEEKS.shown)} height="300" opacity="0.4" />
            <g data-lines="">
              {lines.map((line, index) => (
                <path key={index} className={index === best ? styles.mark : styles.quiet} d={linePath(line.slice(0, WEEKS.shown + 1), OVERFIT)} data-index={index} />
              ))}
            </g>
            <g data-after="" />
            <path className={styles.dash} d={`M${OVERFIT.x(WEEKS.shown)} 10V310`} />
            <text className={styles.textQuiet} x={OVERFIT.x(WEEKS.shown) - 10} y="326" textAnchor="end">
              what you may look at
            </text>
            <text className={styles.textQuiet} x={OVERFIT.x(WEEKS.shown) + 10} y="326">
              set aside
            </text>
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Strategies tried: <b data-out="">{FIRST_COUNT}</b>
            </span>
            <input type="range" min={5} max={200} step={5} defaultValue={FIRST_COUNT} data-in="" />
          </label>
          <div className={`${styles.buttons} ${styles.needsScript}`}>
            <button type="button" className={`${styles.button} ${styles.primary}`} data-open="">
              Trust the bright one
            </button>
            <button type="button" className={styles.button} data-other="">
              Pick another
            </button>
            <button type="button" className={styles.button} data-new="">
              Draw new ones
            </button>
          </div>
          <p className={styles.says} role="status" data-says="">
            The best of {FIRST_COUNT} has a Sharpe ratio, profit measured against its ups and downs, that luck alone is expected to push to about {luckyBest(FIRST_COUNT).toFixed(1)}. Many funds would be proud of that.
          </p>
          <p className={`${styles.basis} ${styles.needsScript}`} data-tally="" />
        </div>
      </div>
    </Lab>
  )
}

const LEDGER = [
  { name: 'Candidate submitted', text: 'The idea, its rules, its costs, and how many others were tried.' },
  { name: 'Candidate frozen', text: 'Nothing about it may change now. The months it will be judged on are named.' },
  { name: 'Holdout claimed', text: 'The key to those months is taken. There is one key.' },
  { name: 'Holdout evaluated', text: 'The result, whatever it is, beside doing nothing and beside simply holding.' },
]

/** One key, used once: the registry's rules as a chain a visitor can try to break. */
export function FxilLedger({ headingLevel }: ExhibitProps = {}) {
  return (
    <Lab
      name="fxil-ledger"
      headingLevel={headingLevel}
      title="One key, used once"
      intro="The months set aside can be opened a single time. Afterwards they are ordinary history, and testing on them again proves nothing. So the lab keeps a ledger. Try to cheat it."
      basis="The rules are those of the real registry. The entries are invented; the fingerprints are real SHA-256, computed in your browser."
    >
      <div className={styles.floor}>
        <ol className={styles.ledger} data-ledger="">
          {LEDGER.map((entry) => (
            <li key={entry.name} className={styles.entry}>
              <b>{entry.name}</b>
              <span>{entry.text}</span>
            </li>
          ))}
        </ol>
        <div className={`${styles.side} ${styles.first}`}>
          <div className={`${styles.buttons} ${styles.needsScript}`}>
            <button type="button" className={`${styles.button} ${styles.primary}`} data-step="">
              Submit an idea
            </button>
            <button type="button" className={styles.button} data-change="" disabled>
              Improve it a little
            </button>
            <button type="button" className={styles.button} data-peek="" disabled>
              Open the months again
            </button>
            <button type="button" className={styles.button} data-edit="" disabled>
              Rewrite the past
            </button>
            <button type="button" className={styles.button} data-reset="" disabled>
              Empty the ledger
            </button>
          </div>
          <p className={styles.says} role="status" data-says="">
            Each entry carries the fingerprint of the one before it, so the order cannot be changed and nothing can be added in the middle.
          </p>
        </div>
      </div>
      <div hidden data-entries={JSON.stringify(LEDGER)} data-entry-class={styles.entry} />
    </Lab>
  )
}
