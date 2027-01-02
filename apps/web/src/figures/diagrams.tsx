import { type ComponentType, createElement, type ReactNode } from 'react'

import type { DiagramKey } from '@/content/diagram-names'

import styles from './diagrams.module.css'

// Technical diagrams (ADR-0050): boxes, lines and words, drawn from the
// projects' own documents. What does not exist yet has a broken outline and
// says so in words. Each diagram is drawn twice, for a wide column and for a
// phone, so its words are never shrunk.

type Words = string | string[]
const linesOf = (words: Words) => (Array.isArray(words) ? words : [words])

function Box({ x, y, w, h, name, words = [], later = false, dark = false }: { x: number; y: number; w: number; h: number; name: string; words?: Words; later?: boolean; dark?: boolean }) {
  const rows = linesOf(words)
  const top = y + (h - (18 + rows.length * 17)) / 2 + 13
  return (
    <g className={dark ? styles.dark : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={3} className={later ? styles.later : styles.box} />
      <text x={x + 14} y={top} className={styles.name}>
        {name}
      </text>
      {rows.map((row, i) => (
        <text key={row} x={x + 14} y={top + 18 + i * 17} className={styles.words}>
          {row}
        </text>
      ))}
    </g>
  )
}

/** The corners of a path of straight lines, in the few commands the diagrams use. */
function corners(d: string): { x: number; y: number }[] {
  let [x, y] = [0, 0]
  return [...d.matchAll(/([MHV])([\d.]+)(?:[ ,]([\d.]+))?/g)].map(([, command, first, second]) => {
    if (command === 'M') [x, y] = [Number(first), Number(second)]
    else if (command === 'H') x = Number(first)
    else y = Number(first)
    return { x, y }
  })
}

/** The head at `to`, pointing away from `from`. Drawn, not a marker: a marker is lost when the drawing that defines it is hidden. */
function headAt(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const [dx, dy] = [Math.sign(to.x - from.x), Math.sign(to.y - from.y)]
  const [bx, by] = [to.x - dx * 9, to.y - dy * 9]
  return `M${to.x} ${to.y}L${bx - dy * 4} ${by + dx * 4}L${bx + dy * 4} ${by - dx * 4}Z`
}

/** A line with a head, straight or with corners. */
function Arrow({ d, both = false, axis = false }: { d: string; both?: boolean; /** The line of time under a drawing. */ axis?: boolean }) {
  const points = corners(d)
  return (
    <g>
      <path d={d} className={axis ? styles.axis : styles.arrow} />
      <path d={headAt(points[points.length - 2], points[points.length - 1])} className={styles.head} />
      {both ? <path d={headAt(points[1], points[0])} className={styles.head} /> : null}
    </g>
  )
}

const Note = ({ x, y, children, end = false, middle = false }: { x: number; y: number; children: ReactNode; end?: boolean; middle?: boolean }) => (
  <text x={x} y={y} textAnchor={end ? 'end' : middle ? 'middle' : 'start'} className={styles.words}>
    {children}
  </text>
)

function Pair({ label, wide, narrow }: { label: string; wide: { box: string; art: ReactNode }; narrow: { box: string; art: ReactNode } }) {
  return (
    <div className={styles.pair} role="img" aria-label={label}>
      <svg viewBox={wide.box} className={styles.wide} aria-hidden="true">
        {wide.art}
      </svg>
      <svg viewBox={narrow.box} className={styles.narrow} aria-hidden="true">
        {narrow.art}
      </svg>
    </div>
  )
}

function AxiisSystem() {
  return (
    <Pair
      label="The window, written with React and Tauri, sends fixed commands to the Host, a Rust program. The Host starts and supervises the Core, a Python program, and speaks to it only on this computer, with a new secret at every start. The Core holds the memory in SQLite, the fixed rules, and an interface behind which any language model can stand. No local model is connected yet."
      wide={{
        box: '0 0 760 292',
        art: (
          <>
            <rect x={0.5} y={0.5} width={759} height={291} rx={4} className={styles.ground} />
            <Note x={18} y={26}>
              Everything inside this frame runs on one computer
            </Note>
            <Box x={18} y={104} w={164} h={92} name="Window" words={['React and Tauri', 'What the owner sees']} />
            <Arrow both d="M182 150H262" />
            <Note x={222} y={138} middle>
              fixed
            </Note>
            <Note x={222} y={172} middle>
              commands
            </Note>
            <Box x={262} y={92} w={162} h={116} dark name="Host" words={['Rust', 'Starts and stops', 'the Core, holds the', 'permissions']} />
            <Arrow both d="M424 150H514" />
            <Note x={469} y={138} middle>
              gRPC, secret
            </Note>
            <Note x={469} y={172} middle>
              per start
            </Note>
            <rect x={514} y={44} width={228} height={230} rx={3} className={styles.box} />
            <text x={530} y={70} className={styles.name}>
              Core
            </text>
            <Note x={574} y={70}>
              Python
            </Note>
            <Box x={530} y={84} w={196} h={54} name="Memory" words="SQLite, owner’s choices" />
            <Box x={530} y={146} w={196} h={54} name="Fixed rules" words="Exact answers, no model" />
            <Box x={530} y={208} w={196} h={54} later name="Model interface" words="No local model yet" />
          </>
        ),
      }}
      narrow={{
        box: '0 0 326 560',
        art: (
          <>
            <rect x={0.5} y={0.5} width={325} height={559} rx={4} className={styles.ground} />
            <Note x={16} y={26}>
              Everything here runs on one computer
            </Note>
            <Box x={14} y={42} w={298} h={62} name="Window" words="React and Tauri. What the owner sees" />
            <Arrow both d="M60 104V148" />
            <Note x={76} y={131}>
              fixed commands
            </Note>
            <Box x={14} y={148} w={298} h={80} dark name="Host" words={['Rust. Starts and stops the Core,', 'holds the permissions']} />
            <Arrow both d="M60 228V276" />
            <Note x={76} y={257}>
              gRPC, a new secret at every start
            </Note>
            <rect x={14} y={276} width={298} height={268} rx={3} className={styles.box} />
            <text x={28} y={303} className={styles.name}>
              Core
            </text>
            <Note x={72} y={303}>
              Python
            </Note>
            <Box x={28} y={318} w={270} h={62} name="Memory" words="SQLite, the owner’s choices" />
            <Box x={28} y={390} w={270} h={62} name="Fixed rules" words="Exact answers, no model" />
            <Box x={28} y={462} w={270} h={66} later name="Model interface" words="No local model connected yet" />
          </>
        ),
      }}
    />
  )
}

function AxiisMessage() {
  return (
    <Pair
      label="A message first meets the fixed rules. If the whole message fits a rule, the answer is exact and names what it used. A wish to remember something becomes an offer, and only the owner’s yes writes it into memory, which is read back before the window says that it is kept. Everything else goes to the model interface; while no local model is connected, AXIIS says that it cannot answer yet."
      wide={{
        box: '0 0 760 262',
        art: (
          <>
            <Box x={0} y={92} w={112} h={62} name="Message" words="from the owner" />
            <Arrow d="M112 123H152" />
            <Box x={152} y={84} w={156} h={78} name="Fixed rules" words={['Does the whole', 'message fit one?']} />
            <Arrow d="M230 84V40H352" />
            <Note x={240} y={28}>
              a question
            </Note>
            <Box x={352} y={0} w={408} h={78} name="Exact answer" words={['From the clock, the memory or its own state,', 'and it says which one it used']} />
            <Arrow d="M308 123H352" />
            <Note x={330} y={111} middle>
              a wish
            </Note>
            <Box x={352} y={92} w={122} h={62} name="Offer" words="Keep this?" />
            <Arrow d="M474 123H528" />
            <Note x={500} y={111} middle>
              his yes
            </Note>
            <Box x={528} y={84} w={232} h={78} dark name="Memory" words={['Written, read back,', 'and only then “kept”']} />
            <Arrow d="M230 162V222H352" />
            <Note x={240} y={242}>
              anything else
            </Note>
            <Box x={352} y={184} w={408} h={78} later name="Model interface" words={['No local model is connected:', 'it says that it cannot answer yet']} />
          </>
        ),
      }}
      narrow={{
        box: '0 0 326 580',
        art: (
          <>
            <Box x={0} y={0} w={326} h={58} name="Message" words="from the owner" />
            <Arrow d="M40 58V92" />
            <Box x={0} y={92} w={326} h={58} name="Fixed rules" words="Does the whole message fit one?" />
            <path d="M16 150V516" className={styles.arrow} />
            <Arrow d="M16 200H48" />
            <Note x={48} y={172}>
              a question
            </Note>
            <Box x={48} y={180} w={278} h={76} name="Exact answer" words={['From the clock, the memory or its', 'own state, and it says which']} />
            <Arrow d="M16 312H48" />
            <Note x={48} y={284}>
              a wish to remember something
            </Note>
            <Box x={48} y={292} w={278} h={56} name="Offer" words="Keep this?" />
            <Arrow d="M88 348V384" />
            <Note x={102} y={371}>
              his yes
            </Note>
            <Box x={48} y={384} w={278} h={76} dark name="Memory" words={['Written, read back,', 'and only then “kept”']} />
            <Arrow d="M16 516H48" />
            <Note x={48} y={484}>
              anything else
            </Note>
            <Box x={48} y={494} w={278} h={78} later name="Model interface" words={['No local model is connected:', 'it says that it cannot answer yet']} />
          </>
        ),
      }}
    />
  )
}

const PATH: { name: string; words: string; state: 'Built' | 'Partly built' | 'Planned' }[] = [
  { name: 'Admission', words: 'No file enters without its source and its licence. The licence is hashed into the record.', state: 'Built' },
  { name: 'Probe', words: 'Reads a file’s structure without printing a price, and refuses what ingestion would refuse.', state: 'Built' },
  { name: 'Ingestion', words: 'Copies each file once, checks every row, and stores it by day with a fingerprint.', state: 'Built' },
  { name: 'Quality report', words: 'Counts gaps, duplicates and crossed prices. The locked months get counts only.', state: 'Built' },
  { name: 'Bars', words: 'Prices by hour or day. Each bar carries the moment it could first be known.', state: 'Built' },
  { name: 'Execution engine', words: 'Orders at prices somebody could really have got. The first engine was rejected; a new one comes next.', state: 'Planned' },
  { name: 'Statistics', words: 'Costs, drawdown and the chance that a result is luck. Not yet joined into one run.', state: 'Partly built' },
  { name: 'Registry', words: 'Every experiment is written down before it runs. The locked months open once.', state: 'Partly built' },
]

function FxilPath() {
  return (
    <div className={styles.pathFrame}>
    <ol className={styles.path}>
      {PATH.map((stage) => (
        <li key={stage.name} data-state={stage.state === 'Planned' ? 'later' : undefined}>
          <b>{stage.name}</b>
          <span>{stage.words}</span>
          <i>{stage.state}</i>
        </li>
      ))}
    </ol>
    </div>
  )
}

/** Five rounds: learn from the past, leave a gap, test on what follows. The last twelve months stay closed. */
function split(width: number, rowH: number, left: number) {
  const lock = width * 0.17
  const w = width - left - lock - 10
  const rows = [0, 1, 2, 3, 4].map((i) => {
    const y = 34 + i * rowH
    const train = w * (0.3 + i * 0.13)
    const gap = Math.max(8, w * 0.022)
    return { i, y, train, gap, test: w * 0.14 }
  })
  return { lock, w, rows, foot: 34 + 5 * rowH }
}

function FxilSplit() {
  const draw = (width: number, rowH: number, left: number) => {
    const plan = split(width, rowH, left)
    const h = rowH - 12
    return {
      box: `0 0 ${width} ${plan.foot + 34}`,
      art: (
        <>
          <defs>
            <pattern id={`hatch-${width}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V7" className={styles.hatch} />
            </pattern>
          </defs>
          <Note x={left} y={18}>
            Learn from
          </Note>
          <Note x={left + plan.w * 0.48} y={18}>
            Test on
          </Note>
          <Note x={width} y={18} end>
            Locked
          </Note>
          {plan.rows.map((row) => (
            <g key={row.i}>
              {left > 0 ? (
                <text x={0} y={row.y + h / 2 + 5} className={styles.words}>
                  Round {row.i + 1}
                </text>
              ) : null}
              <rect x={left} y={row.y} width={row.train} height={h} className={styles.train} />
              <rect x={left + row.train + row.gap} y={row.y} width={row.test} height={h} className={styles.test} />
            </g>
          ))}
          <rect x={width - plan.lock} y={34} width={plan.lock} height={plan.foot - 34 - 12} fill={`url(#hatch-${width})`} className={styles.locked} />
          <Arrow axis d={`M${left} ${plan.foot}H${width}`} />
          <Note x={left} y={plan.foot + 22}>
            Earlier
          </Note>
          <Note x={width} y={plan.foot + 22} end>
            Last 12 months
          </Note>
        </>
      ),
    }
  }
  return <Pair label="Five rounds. In each one the lab learns from everything before a point in time, leaves a gap, and tests on the months that follow. The last twelve months of every dataset are locked before anyone looks at a result, and are opened once." wide={draw(760, 36, 74)} narrow={draw(326, 34, 0)} />
}

function Moment({ x, y, name, words, up }: { x: number; y: number; name: string; words: string; up: boolean }) {
  return (
  <g>
    <path d={`M${x} ${y}V${up ? y - 34 : y + 34}`} className={styles.rule} />
    <circle cx={x} cy={y} r={5} className={styles.dot} />
    <text x={x} y={up ? y - 58 : y + 52} textAnchor="middle" className={styles.name}>
      {name}
    </text>
    <text x={x} y={up ? y - 41 : y + 69} textAnchor="middle" className={styles.words}>
      {words}
    </text>
  </g>
)
}

function FxilTimes() {
  return (
    <Pair
      label="An example on a line of time. A figure is scheduled for 14:30, published at 14:31 and reaches the lab at 14:33. A decision taken at 14:32 may not use it. A decision taken at 14:40 may. A corrected value published a month later is stored beside the first one and never replaces it in the past."
      wide={{
        box: '0 0 760 196',
        art: (
          <>
            <Arrow axis d="M20 98H742" />
            <rect x={300} y={92} width={436} height={12} className={styles.band} />
            <Moment x={82} y={98} up name="14:30" words="scheduled" />
            <Moment x={186} y={98} up name="14:31" words="published" />
            <Moment x={300} y={98} up name="14:33" words="known to the lab" />
            <Moment x={243} y={98} up={false} name="Decision at 14:32" words="may not use it" />
            <Moment x={446} y={98} up={false} name="Decision at 14:40" words="may use it" />
            <Moment x={632} y={98} up name="One month later" words="corrected value, stored beside it" />
          </>
        ),
      }}
      narrow={{
        box: '0 0 326 330',
        art: (
          <>
            <Arrow axis d="M24 10V322" />
            <rect x={18} y={156} width={12} height={150} className={styles.band} />
            {[
              { y: 26, name: '14:30', words: 'The figure is scheduled' },
              { y: 70, name: '14:31', words: 'It is published' },
              { y: 114, name: '14:32', words: 'A decision here may not use it' },
              { y: 158, name: '14:33', words: 'The lab knows it' },
              { y: 212, name: '14:40', words: 'A decision here may use it' },
              { y: 276, name: 'One month later', words: 'A corrected value is stored beside it' },
            ].map((mark) => (
              <g key={mark.name}>
                <circle cx={24} cy={mark.y} r={5} className={styles.dot} />
                <text x={46} y={mark.y + 1} className={styles.name}>
                  {mark.name}
                </text>
                <text x={46} y={mark.y + 19} className={styles.words}>
                  {mark.words}
                </text>
              </g>
            ))}
          </>
        ),
      }}
    />
  )
}

const DRAWN: Record<DiagramKey, ComponentType> = {
  'diagram-axiis-system': AxiisSystem,
  'diagram-axiis-message': AxiisMessage,
  'diagram-fxil-path': FxilPath,
  'diagram-fxil-split': FxilSplit,
  'diagram-fxil-times': FxilTimes,
}

export function Diagram({ name }: { name: DiagramKey }) {
  return createElement(DRAWN[name])
}
export const DRAWN_KEYS = Object.keys(DRAWN) as DiagramKey[]
