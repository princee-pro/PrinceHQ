import { decompose, survey, TOWN, TOWN_TRUTH } from '../../../public/enhance/models.js'
import type { ExhibitProps } from '../heading'
import { Choices, Lab, percent } from './Lab'
import styles from './labs.module.css'

// The exhibits of the DHS research room (ADR-0021). Everything is invented:
// no figure here describes Rwanda, and each exhibit says so.

const range = (count: number) => Array.from({ length: count }, (_, index) => index)

/** Why every answer needs a weight. */
export function DhsWeights({ headingLevel }: ExhibitProps = {}) {
  const centre = 60
  const now = survey(centre)
  const x = (value: number) => 40 + (value / 0.4) * 560
  return (
    <Lab
      name="dhs-weights"
      headingLevel={headingLevel}
      title="Who was asked is not who lives there"
      intro="A town has 1,000 people: 300 in the centre, 700 around it. A hundred of them are asked one question. Move the slider to ask more of them in the centre, where it is easier."
      basis="An invented town. In the centre 10% would say yes, around it 30%, so the truth is 24%. No figure here describes Rwanda."
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 300" aria-hidden="true" focusable="false">
            <g data-people="">
              {range(100).map((index) => (
                <circle key={index} className={index < centre ? styles.fillMark : styles.fillInk} cx={48 + (index % 25) * 22.8} cy={26 + Math.floor(index / 25) * 24} r={index < centre ? 3.8 : 7.1} />
              ))}
            </g>
            <path className={styles.quiet} d="M40 270H600" />
            {[0, 0.1, 0.2, 0.3, 0.4].map((tick) => (
              <text key={tick} className={styles.textQuiet} x={x(tick)} y="292" textAnchor="middle">
                {percent(tick)}
              </text>
            ))}
            <path className={styles.dash} d={`M${x(TOWN_TRUTH)} 140V270`} />
            <text className={styles.textQuiet} x={x(TOWN_TRUTH) + 8} y="150">
              the truth
            </text>
            {/* Counting every answer once */}
            <g data-raw="" transform={`translate(${x(now.raw)} 0)`}>
              <path className={styles.ink} data-half="raw" d={`M${-now.half.raw * 1400} 184H${now.half.raw * 1400}`} />
              <circle className={styles.fillInk} cy="184" r="7" />
              <text className={styles.text} x="0" y="172" textAnchor="middle">
                every answer once
              </text>
            </g>
            {/* Letting each answer stand for its people */}
            <g transform={`translate(${x(TOWN_TRUTH)} 0)`}>
              <path className={styles.mark} data-half="weighted" d={`M${-now.half.weighted * 1400} 236H${now.half.weighted * 1400}`} />
              <circle className={styles.fillMark} cy="236" r="7" />
              <text className={styles.text} x="12" y="224">
                weighted
              </text>
            </g>
          </svg>
        </div>
        <div className={styles.side}>
          <label className={`${styles.control} ${styles.needsScript}`}>
            <span>
              Asked in the centre: <b data-out="">{centre}</b> of 100
            </span>
            <input type="range" min={10} max={90} step={5} defaultValue={centre} data-in="" />
          </label>
          <p className={styles.says} role="status" data-says="">
            Count every answer once and the town says {percent(now.raw)}. Let each centre answer stand for {(TOWN.centre.people / centre).toFixed(0)} people and each other one for{' '}
            {(TOWN.around.people / (100 - centre)).toFixed(1)}, and it says {percent(TOWN_TRUTH)}, which is true. The price: these 100 answers are now worth about {now.worth.toFixed(0)}.
          </p>
        </div>
      </div>
    </Lab>
  )
}

/** One gap, two honest answers. */
export function DhsDecomposition({ headingLevel }: ExhibitProps = {}) {
  const splits = [decompose('first'), decompose('second')]
  const width = (value: number) => value * 100 * 62
  return (
    <Lab
      name="dhs-decomposition"
      headingLevel={headingLevel}
      title="One gap, two honest answers"
      intro="Between two rounds of a survey, a rate went from 16% to 24%. How much of that is because the groups changed size, and how much because life inside them changed? It depends on which round you measure with."
      basis="Two invented groups. Group A shrank from 70% to 50% of the sample; its rate went from 10% to 12%. Group B grew from 30% to 50%; its rate went from 30% to 36%."
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          {splits.map((split, index) => (
            <div key={index} className={styles.panel} data-for={index + 1}>
              <svg viewBox="0 0 640 230" aria-hidden="true" focusable="false">
                <text className={styles.textQuiet} x="40" y="24">
                  The whole gap: {(split.gap * 100).toFixed(0)} points
                </text>
                <rect className={styles.fillQuiet} x="40" y="36" width={width(split.gap)} height="34" />
                <text className={styles.textQuiet} x="40" y="112">
                  The groups changed size
                </text>
                <rect className={styles.fillMark} x="40" y="122" width={width(split.composition)} height="34" />
                <text className={styles.text} x={48 + width(split.composition)} y="144">
                  {(split.composition * 100).toFixed(1)}
                </text>
                <text className={styles.textQuiet} x={40 + width(split.composition)} y="184">
                  What remains
                </text>
                <rect className={styles.fillInk} x={40 + width(split.composition)} y="194" width={width(split.remaining)} height="34" />
                <text className={styles.text} x={48 + width(split.gap)} y="216">
                  {(split.remaining * 100).toFixed(1)}
                </text>
              </svg>
            </div>
          ))}
        </div>
        <div className={styles.side}>
          <Choices name="dhs-reference" legend="Measure with the rates of" options={['the first round', 'the second round']} />
          {splits.map((split, index) => (
            <p key={index} className={`${styles.says} ${styles.panel}`} data-for={index + 1}>
              With the {index === 0 ? 'first' : 'second'} round’s rates, {(split.composition * 100).toFixed(1)} of the 8 points come from who was in the sample. The other {(split.remaining * 100).toFixed(1)} are left over: changed lives, missing questions and model error together. Left over is not the same as explained.
            </p>
          ))}
        </div>
      </div>
    </Lab>
  )
}

const ORDERS = [
  {
    option: 'She left school, and later became pregnant',
    marks: [
      { x: 200, kind: 'school' },
      { x: 400, kind: 'pregnancy' },
    ],
    arrow: 'M224 100C270 58 330 58 376 100m-15 -4l15 4l-4 -15',
    may: 'Staying in school might have protected her. This is the order the policy question is about.',
    not: 'That school alone would have done it. What made her leave may matter just as much.',
  },
  {
    option: 'She became pregnant, and then left school',
    marks: [
      { x: 200, kind: 'pregnancy' },
      { x: 400, kind: 'school' },
    ],
    arrow: 'M224 100C270 58 330 58 376 100m-15 -4l15 4l-4 -15',
    may: 'Pregnancy ends schooling. The help she needs is a way back.',
    not: 'That school protects. Here the arrow points the other way, and the same table of numbers comes out.',
  },
  {
    option: 'Something earlier led to both',
    marks: [
      { x: 330, kind: 'school' },
      { x: 430, kind: 'pregnancy' },
      { x: 130, kind: 'cause' },
    ],
    arrow: 'M150 88C200 44 270 44 316 88m-15 -4l15 4l-4 -15M150 130C230 196 350 196 418 134m-1 16l1 -16l-15 5',
    may: 'Poverty, distance or a family crisis can close the school door and open the other one.',
    not: 'That either caused the other. Keep her in school, and what drove both is still there.',
  },
  {
    option: 'The survey asked once, and only knows today',
    marks: [
      { x: 520, kind: 'school' },
      { x: 520, kind: 'pregnancy' },
    ],
    arrow: '',
    may: 'Among those asked, not being in school and having been pregnant go together, or they do not.',
    not: 'Which came first. All three stories above end in this same picture, and no model can tell them apart afterwards.',
  },
] as const

/** Which came first? */
export function DhsTiming({ headingLevel }: ExhibitProps = {}) {
  return (
    <Lab
      name="dhs-timing"
      headingLevel={headingLevel}
      title="One table, four stories"
      intro="Does staying in school make a teenage pregnancy less likely? The table that seems to answer it looks the same for four very different lives. Choose one."
      basis="A way of thinking, not data. No story here is about a real person."
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          {ORDERS.map((order, index) => (
            <div key={order.option} className={styles.panel} data-for={index + 1}>
              <svg viewBox="0 0 640 220" aria-hidden="true" focusable="false">
                <path className={styles.quiet} d="M40 110H600" />
                <text className={styles.textQuiet} x="40" y="206">
                  earlier
                </text>
                <text className={styles.textQuiet} x="600" y="206" textAnchor="end">
                  the day of the survey
                </text>
                <path className={styles.dash} d="M600 40V184" />
                {index === 3 ? <path className={styles.dash} d="M60 80H400V140H60Z" /> : null}
                {index === 3 ? (
                  <text className={styles.textQuiet} x="230" y="115" textAnchor="middle">
                    not asked
                  </text>
                ) : null}
                {order.marks.map((mark, at) => {
                  const y = index === 3 ? 92 + at * 38 : 110
                  const words = mark.kind === 'school' ? 'left school' : mark.kind === 'pregnancy' ? 'pregnancy' : 'something earlier'
                  return (
                    <g key={mark.kind}>
                      {mark.kind === 'school' ? <rect className={styles.fillInk} x={mark.x - 11} y={y - 11} width="22" height="22" /> : null}
                      {mark.kind === 'pregnancy' ? <circle className={styles.fillMark} cx={mark.x} cy={y} r="12" /> : null}
                      {mark.kind === 'cause' ? <path className={styles.ink} d={`M${mark.x} ${y - 14}l14 14l-14 14l-14 -14Z`} /> : null}
                      <text className={styles.text} x={index === 3 ? mark.x - 22 : mark.x} y={index === 3 ? y + 5 : y + 36} textAnchor={index === 3 ? 'end' : 'middle'}>
                        {words}
                      </text>
                    </g>
                  )
                })}
                {order.arrow ? <path className={styles.ink} d={order.arrow} /> : null}
              </svg>
            </div>
          ))}
        </div>
        <div className={styles.side}>
          <Choices name="dhs-order" legend="What happened" options={ORDERS.map((order) => order.option)} />
          {ORDERS.map((order, index) => (
            <dl key={order.option} className={`${styles.verdict} ${styles.panel}`} data-for={index + 1}>
              <div>
                <dt>You may say</dt>
                <dd>{order.may}</dd>
              </div>
              <div>
                <dt>You may not say</dt>
                <dd>{order.not}</dd>
              </div>
            </dl>
          ))}
        </div>
      </div>
    </Lab>
  )
}

const CONDITIONS = [
  'We know she was in school before anything else happened',
  'What affects both was measured before too',
  'Every kind of person could have been in either group',
  'The plan was written down and reviewed before anyone looked',
]

/** The gate in front of the causal forest. */
export function DhsGate({ headingLevel }: ExhibitProps = {}) {
  return (
    <Lab
      name="dhs-gate"
      headingLevel={headingLevel}
      title="Four bars in front of one word"
      intro="The notebook contains code for a causal forest, and switches it off. The word “effect” may only be used once four conditions hold. Tick what is true, and watch the bars."
      basis="The conditions are the notebook’s own. Today none of the four is met, so the code does not run."
    >
      <div className={styles.floor}>
        <div className={styles.stage}>
          <svg viewBox="0 0 640 240" aria-hidden="true" focusable="false">
            <circle className={styles.ink} cx="60" cy="130" r="26" />
            <text className={styles.text} x="60" y="182" textAnchor="middle">
              association
            </text>
            <path className={`${styles.ink} ${styles.gatePath}`} d="M92 130H536m-16 -9l16 9l-16 9" />
            <circle className={styles.mark} cx="576" cy="130" r="26" />
            <text className={styles.text} x="576" y="182" textAnchor="middle">
              effect
            </text>
            {CONDITIONS.map((condition, index) => (
              <g key={condition} className={styles.gateBar} data-bar={index + 1}>
                <rect className={styles.fillInk} x={166 + index * 92} y="78" width="12" height="104" />
              </g>
            ))}
          </svg>
        </div>
        <div className={styles.side}>
          <fieldset className={styles.choices}>
            <legend>Is it true that</legend>
            {CONDITIONS.map((condition, index) => (
              <label key={condition} className={styles.choice}>
                <input type="checkbox" name={`g${index + 1}`} />
                <span>{condition}</span>
              </label>
            ))}
          </fieldset>
          <p className={`${styles.says} ${styles.whenShut}`}>The way is shut. What can be reported is that two things go together, with the uncertainty of the survey, and in those words.</p>
          <p className={`${styles.says} ${styles.whenOpen}`}>All four bars are up. An effect may now be estimated, for the people the data covers, and still with its uncertainty. A different result is possible. So is none.</p>
        </div>
      </div>
    </Lab>
  )
}
