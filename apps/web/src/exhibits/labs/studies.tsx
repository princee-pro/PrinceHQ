import {
  ANSWERS,
  answers,
  answersSays,
  cutLine,
  decide,
  effect,
  EFFECT,
  effectSays,
  fieldSays,
  forecast,
  forecastSays,
  gapSays,
  HAPPENED,
  inspect,
  joined,
  PLATE,
  plateSays,
  PRICES,
  readField,
  RECEIPT,
  SAID,
  SALES,
  understand,
  WANTS,
  wordsSay,
} from '../../../public/enhance/study-models.js'
import { linePath } from '../../../public/enhance/models.js'
import type { ExhibitProps } from '../heading'
import { Choices, Lab } from './Lab'
import styles from './labs.module.css'

// One exhibit for each design study (S7-D): the study's own question, small
// enough to be worked by hand. Drawn here in its first state, moved by
// public/enhance/study-labs.js. Everything in them is invented.

const Says = ({ children }: { children: string }) => (
  <p className={styles.says} role="status" data-says="">
    {children}
  </p>
)

export const MARKET = { x: (week: number) => 40 + week * 51, y: (price: number) => 270 - (price - 350) * 0.42 }

export function MarketpulseGap({ headingLevel }: ExhibitProps = {}) {
  const { x, y } = MARKET
  const { reported, from, to } = PRICES
  const part = (start: number, end: number) => linePath(reported.slice(start, end) as number[], { x: (index) => x(start + index), y })
  return (
    <Lab name="marketpulse-gap" headingLevel={headingLevel} title="Three weeks nobody reported" intro="One product, one market, twelve weeks. Three of them are missing. Decide what really happened, then decide what the chart does about it." basis="Invented prices of no real product or market.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 300" aria-hidden="true" focusable="false">
            <rect className={styles.fillQuiet} x={x(from) - 25} y="20" width={x(to - 1) - x(from) + 50} height="250" opacity="0.35" />
            <path className={styles.quiet} d="M30 270H620" />
            <path className={styles.ink} d={part(0, from)} />
            <path className={styles.ink} d={part(to, reported.length)} />
            {reported.map((price, week) => (price === null ? null : <circle key={week} className={styles.fillInk} cx={x(week)} cy={y(price)} r="4" />))}
            <path className={styles.mark} data-joined="" d={linePath([reported[from - 1] as number, ...joined(), reported[to] as number], { x: (index) => x(from - 1 + index), y })} />
            <g data-real="">
              {HAPPENED[3].real.map((price, index) => (
                <circle key={index} className={styles.dash} data-week={index} cx={x(from + index)} cy={y(price ?? 0)} r="6" />
              ))}
            </g>
            <text className={styles.textQuiet} x={x(from + 1)} y="12" textAnchor="middle">
              dashed: the real price
            </text>
            <text className={styles.textQuiet} x={x(from + 1)} y="292" textAnchor="middle" data-why="">
              not reported
            </text>
          </svg>
        </div>
        <div className={styles.side}>
          <Says>{gapSays(3, 1)}</Says>
          <div className={styles.needsScript}>
            <Choices name="mp-cause" legend="What really happened" options={Object.values(HAPPENED).map(({ name }) => name)} chosen={3} />
          </div>
          <div className={styles.needsScript}>
            <Choices name="mp-way" legend="What the chart does" options={['Joins the dots', 'Leaves the gap', 'Says why it is empty']} />
          </div>
        </div>
      </div>
    </Lab>
  )
}

export const GROUPS = { y: (value: number) => 270 - (value - 30) * 8.5, before: 130, after: 470 }

export function ImpactlabAnyway({ headingLevel }: ExhibitProps = {}) {
  const anyway = 7
  const { expected } = effect(anyway, false)
  const { y, before, after } = GROUPS
  return (
    <Lab name="impactlab-anyway" headingLevel={headingLevel} title="It got better. Because of you?" intro="A programme ran in one group of schools and not in another. The schools with it improved. Move what the others gained by themselves." basis="Two invented groups and one invented score. The method is difference in differences, with the assumption it lives on.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 300" aria-hidden="true" focusable="false">
            <path className={styles.quiet} d="M60 270H600" />
            <path className={styles.ink} d={`M${before} ${y(EFFECT.before)}L${after} ${y(EFFECT.after)}`} />
            <path className={styles.quiet} data-other="" d={`M${before} ${y(EFFECT.other)}L${after} ${y(EFFECT.other + anyway)}`} />
            <path className={styles.dash} data-expected="" d={`M${before} ${y(EFFECT.before)}L${after} ${y(expected)}`} />
            <path className={styles.mark} data-left="" d={`M${after + 14} ${y(expected)}V${y(EFFECT.after)}`} />
            <circle className={styles.fillInk} cx={before} cy={y(EFFECT.before)} r="5" />
            <circle className={styles.fillInk} cx={after} cy={y(EFFECT.after)} r="5" />
            <text className={styles.text} x={after + 28} y={y(EFFECT.after) + 5}>
              with it
            </text>
            <text className={styles.textQuiet} data-other-name="" x={after + 28} y={y(EFFECT.other + anyway) + 18}>
              without
            </text>
            <text className={styles.textQuiet} x={before} y="292" textAnchor="middle">
              before
            </text>
            <text className={styles.textQuiet} x={after} y="292" textAnchor="middle">
              after
            </text>
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Schools without the programme gained <b data-out="">{anyway}</b> points
            </span>
            <input type="range" min={0} max={12} step={1} defaultValue={anyway} data-in="" />
          </label>
          <label className={`${styles.choice} ${styles.needsScript}`}>
            <input type="checkbox" data-apart="" />
            <span>The two groups were moving apart before it began</span>
          </label>
          <Says>{effectSays(anyway, false)}</Says>
        </div>
      </div>
    </Lab>
  )
}

export const SHOP = { x: (week: number) => 30 + (week / (SALES.learned + SALES.later - 1)) * 580, y: (value: number) => 270 - (value - 30) * 3.6 }

export function RetailsignalClever({ headingLevel }: ExhibitProps = {}) {
  const parts = 6
  const { real, model } = forecast(parts)
  const { x, y } = SHOP
  const edge = (x(SALES.learned - 1) + x(SALES.learned)) / 2
  return (
    <Lab name="retailsignal-clever" headingLevel={headingLevel} title="How clever should it be?" intro="A model learns eighteen weeks of sales and has to say what comes next. Make it simpler or cleverer, and look at both sides of the line." basis="Invented sales with a slow season and some chance. The model is a real one, fitted in your browser: a curve with as many parts as you allow.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 300" aria-hidden="true" focusable="false">
            <rect className={styles.fillQuiet} x={edge} y="10" width={620 - edge} height="280" opacity="0.35" />
            {real.map((value, week) => (
              <circle key={week} className={week < SALES.learned ? styles.fillInk : styles.ink} cx={x(week)} cy={y(value)} r="4" />
            ))}
            <path className={styles.mark} data-line="" d={cutLine(model, { x, y, top: 10, bottom: 290 })} />
            <text className={styles.textQuiet} x="34" y="26">
              it learned from these
            </text>
            <text className={styles.textQuiet} x={edge + 10} y="26">
              it never saw these
            </text>
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Parts it may use: <b data-out="">{parts}</b>
            </span>
            <input type="range" min={1} max={SALES.most} step={1} defaultValue={parts} data-in="" />
          </label>
          <Says>{forecastSays(parts)}</Says>
        </div>
      </div>
    </Lab>
  )
}

export function FlowdeskMessage({ headingLevel }: ExhibitProps = {}) {
  const now = decide(3, false)
  return (
    <Lab name="flowdesk-message" headingLevel={headingLevel} title="Approved, and nobody knows" intro="A manager approves a request. The system saves the decision and sends a message. Now let the computer stop at the worst moment." basis="A simplified model of one request. The rule at the bottom is known as an outbox: the message is written down in the same move as the decision.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 220" aria-hidden="true" focusable="false">
            <path className={styles.quiet} d="M60 60H590M60 150H590" />
            <text className={styles.textQuiet} x="60" y="36">
              the decision
            </text>
            <text className={styles.textQuiet} x="60" y="126">
              the message
            </text>
            <g data-saved="" data-on={now.saved || undefined} className={styles.lamp}>
              <circle cx="230" cy="60" r="11" />
              <text className={styles.text} x="230" y="92" textAnchor="middle">
                saved
              </text>
            </g>
            {[0, 1].map((index) => (
              <g key={index} data-sent={index} data-on={now.sent > index || undefined} className={styles.lamp}>
                <circle cx={430 + index * 90} cy="150" r="11" />
                <text className={styles.text} x={430 + index * 90} y="182" textAnchor="middle">
                  {index === 0 ? 'sent' : 'again'}
                </text>
              </g>
            ))}
            <path className={styles.mark} data-stop="" d="M320 20V200" />
          </svg>
        </div>
        <div className={styles.side}>
          <Says>{now.says}</Says>
          <div className={styles.needsScript}>
            <Choices name="fd-stops" legend="The computer stops" options={['Never', 'Before the decision is saved', 'After it is saved, before the message', 'Right after the message left']} chosen={3} />
            <label className={styles.choice}>
              <input type="checkbox" name="fd-together" />
              <span>Write the message down together with the decision</span>
            </label>
          </div>
        </div>
      </div>
    </Lab>
  )
}

export const SURE = { x: (sure: number) => 40 + sure * 560 }

export function VeritylabSilence({ headingLevel }: ExhibitProps = {}) {
  const bar = 0.5
  const { x } = SURE
  return (
    <Lab name="veritylab-silence" headingLevel={headingLevel} title="Say it, or say nothing" intro="Twelve questions. For each one the system found a passage and an answer, and it knows how well the passage supports it. Decide how well is well enough." basis="Twelve invented questions with invented scores. A filled dot is a right answer, an empty one is wrong, and the system cannot see which is which.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 210" aria-hidden="true" focusable="false">
            <path className={styles.quiet} d="M40 120H600" />
            <g data-dots="">
              {ANSWERS.map(([sure, right]) => (
                <circle key={sure} className={right ? styles.fillInk : styles.ink} data-sure={sure} cx={x(sure)} cy="120" r="9" opacity={sure >= bar ? 1 : 0.28} />
              ))}
            </g>
            <path className={styles.mark} data-bar="" transform={`translate(${x(bar)} 0)`} d="M0 60V180" />
            <text className={styles.textQuiet} x="40" y="160">
              no support
            </text>
            <text className={styles.textQuiet} x="600" y="160" textAnchor="end">
              the passage says exactly this
            </text>
            <text className={styles.text} data-tally="" x="40" y="40">
              {`${answers(bar).right} right, ${answers(bar).wrong} wrong, ${answers(bar).silent} silent`}
            </text>
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              It answers when it is at least <b data-out="">{Math.round(bar * 100)}</b>% supported
            </span>
            <input type="range" min={0} max={100} step={5} defaultValue={bar * 100} data-in="" />
          </label>
          <Says>{answersSays(bar)}</Says>
        </div>
      </div>
    </Lab>
  )
}

export function DoculensPlace({ headingLevel }: ExhibitProps = {}) {
  const field = readField('total', true)
  const [bx, by, bw, bh] = field.box
  return (
    <Lab name="doculens-place" headingLevel={headingLevel} title="Where did this number come from?" intro="A machine has read this receipt. Ask it for a value, and it shows the place on the paper. Then crease the paper." basis="An invented shop and an invented receipt. The numbers for how sure it is are invented too; the check of the sum is real.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 420 290" aria-hidden="true" focusable="false">
            <path className={styles.ink} d="M50 14H370V262l-20 10-20-10-20 10-20-10-20 10-20-10-20 10-20-10-20 10-20-10-20 10-20-10-20 10-20-10-20 10-20-10z" />
            <text className={styles.text} x="76" y="54">
              Imaginary Stationers
            </text>
            <text className={styles.textQuiet} x="76" y="82">
              12 March
            </text>
            {RECEIPT.lines.map((line, index) => (
              <g key={line.name}>
                <text className={styles.text} x="76" y={128 + index * 32}>
                  {line.name}
                </text>
                <text className={styles.text} x="344" y={128 + index * 32} textAnchor="end">
                  {line.price}
                </text>
              </g>
            ))}
            <path className={styles.quiet} d="M76 206H344" />
            <text className={styles.text} x="76" y="234">
              Total
            </text>
            <text className={styles.text} x="344" y="234" textAnchor="end">
              4000
            </text>
            <path className={styles.ink} data-crease="" d="M296 210l14 26-6 4 18 18" />
            <rect className={styles.mark} data-box="" x={bx} y={by} width={bw} height={bh} rx="3" />
          </svg>
        </div>
        <div className={styles.side}>
          <Says>{fieldSays('total', true)}</Says>
          <div className={styles.needsScript}>
            <Choices name="dl-field" legend="Ask it for" options={RECEIPT.fields.map(({ name }) => name)} chosen={4} />
            <label className={styles.choice}>
              <input type="checkbox" name="dl-creased" defaultChecked />
              <span>The paper is creased across the total</span>
            </label>
          </div>
        </div>
      </div>
    </Lab>
  )
}

export const SPOT = 38

export function VisioninspectLight({ headingLevel }: ExhibitProps = {}) {
  const { spots, marked } = inspect(0.9, 1)
  return (
    <Lab name="visioninspect-light" headingLevel={headingLevel} title="The scratch, or only the shadow?" intro="A metal plate with one scratch, and a lamp that slowly moves to one side. Two ways to look for the scratch. One of them is about to stop the whole factory." basis="An invented plate of 144 spots. Both rules really run on it, in your browser, each time you move the lamp.">
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox={`0 0 ${PLATE.wide * SPOT} ${PLATE.high * SPOT}`} aria-hidden="true" focusable="false" data-plate="">
            {spots.flatMap((row, y) =>
              row.map((value, x) => (
                <g key={`${x}-${y}`} data-marked={marked[y][x] || undefined}>
                  <rect className={styles.spot} x={x * SPOT} y={y * SPOT} width={SPOT} height={SPOT} opacity={value.toFixed(2)} />
                  <rect className={styles.spotMark} x={x * SPOT + 3} y={y * SPOT + 3} width={SPOT - 6} height={SPOT - 6} />
                </g>
              )),
            )}
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              How far the lamp has moved to the left: <b data-out="">almost as far as it goes</b>
            </span>
            <input type="range" min={0} max={100} step={5} defaultValue={90} data-in="" />
          </label>
          <Says>{plateSays(0.9, 1)}</Says>
          <div className={styles.needsScript}>
            <Choices name="vi-way" legend="A spot is a defect when it is" options={['darker than a fixed limit', 'darker than the spots around it']} />
          </div>
        </div>
      </div>
    </Lab>
  )
}

export function LinguabridgeMixed({ headingLevel }: ExhibitProps = {}) {
  const now = understand(3, false)
  const { hits } = now.scores[0]
  return (
    <Lab name="linguabridge-mixed" headingLevel={headingLevel} title="Two languages, one sentence" intro="A customer writes to a shop. Choose what they write, and what the system was taught. Watch what it does when it is not sure." basis="An example small enough to see all of it: three wishes and a handful of words. It counts words; a real one would do more, and would fail in the same places.">
      <div className={styles.floor}>
        <div className={styles.side}>
          <p className={styles.sentence} data-words="" lang="rw">
            {now.words.map(({ word, known }, index) => (
              <span key={index} data-known={known || undefined}>
                {word}
              </span>
            ))}
          </p>
          <dl className={styles.wishes} data-wishes="">
            {WANTS.map((want) => {
              const score = now.scores.find(({ name }) => name === want.name)?.hits ?? 0
              return (
                <div key={want.name} data-wish={want.name} data-most={(hits > 0 && score === hits) || undefined}>
                  <dt>{want.name}</dt>
                  <dd>
                    <span data-hits="">{score}</span> {score === 1 ? 'word' : 'words'}
                  </dd>
                </div>
              )
            })}
          </dl>
          <Says>{wordsSay(3, false)}</Says>
        </div>
        <div className={`${styles.side} ${styles.first} ${styles.needsScript}`}>
          <Choices name="lb-said" legend="The customer writes" options={SAID} chosen={3} />
          <label className={styles.choice}>
            <input type="checkbox" name="lb-both" />
            <span>It was taught in Kinyarwanda as well</span>
          </label>
        </div>
      </div>
    </Lab>
  )
}
