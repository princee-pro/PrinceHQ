import type { ReactNode } from 'react'

import { ProjectFigure } from '@/components/projects/ProjectFigure'
import { numberInWords } from '@/content/format'
import type { Journey } from '@/content/journey'
import type { LearningMap } from '@/content/learning-map'
import { linePath, normal, runningTotal, sequence, strategies, WEEKS } from '../../../public/enhance/models.js'
import { busiestSkill, contours, guilloche, intervals, projectLinks, skillPairs } from '@/content/openings'
import { climbOf } from '@/content/programme'
import { PROJECT_FIGURES, type ProjectFigureKey } from '@/content/project-figures'

import styles from './openings.module.css'

// The drawings behind the page openings (ADR-0020). They are decoration, so
// assistive technology skips them, but each one is about its page and says
// in one line what it shows. `faint` is the setting, `line` the ink, `mark`
// the one point.

export type Opening = { drawing: ReactNode; caption: string }

const W = 800
const H = 520
/** The words reach into the left of the sheet, so what matters starts here. */
const LEFT = 150

function Sheet({ children, fit = 'xMaxYMid meet' }: { children: ReactNode; fit?: string }) {
  return (
    <svg className={styles.sheet} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={fit} aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index)

/** Every project's drawing on one sheet, joined where two projects need the same skills. */
export function projectsOpening(projects: { slug: string; figure: ProjectFigureKey | null; skills: string[] }[]): Opening {
  const drawn = projects.filter((project) => project.figure).slice(0, 15)
  const columns = 4
  const cell = { w: (W - LEFT) / columns, h: H / Math.max(3, Math.ceil(drawn.length / columns)) }
  // From the right, where the drawing is clearest: the first projects sit there.
  const centre = (index: number) => {
    const column = columns - 1 - (index % columns)
    return { x: LEFT + column * cell.w + cell.w / 2, y: Math.floor(index / columns) * cell.h + cell.h / 2 + (column % 2 ? 16 : -10) }
  }
  return {
    caption: 'Every project on this page as its own drawing. A line joins two that call on the same skills.',
    drawing: (
      <Sheet>
        {projectLinks(drawn).map(([a, b]) => {
          const [from, to] = [centre(a), centre(b)]
          const middle = (from.x + to.x) / 2
          return <path key={`${a}-${b}`} className={styles.line} d={`M${from.x} ${from.y}H${middle}V${to.y}H${to.x}`} />
        })}
        {drawn.map((project, index) => {
          const { x, y } = centre(index)
          return (
            <g key={project.slug} className={styles.plate}>
              <rect className={styles.knockout} x={x - 66} y={y - 43} width="132" height="86" />
              <svg x={x - 58} y={y - 36} width="116" height="72.5" viewBox="0 0 320 200">
                {project.figure ? <ProjectFigure figure={project.figure} bare /> : null}
              </svg>
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** The learning map itself, without its words. */
export function educationOpening(map: LearningMap): Opening {
  const best = busiestSkill(map)
  const y = (value: number) => (value / 1000) * (H - 40) + 20
  const line = (d: { a: string; b: string; y1: number; y2: number }, x: number) => (
    <path key={`${d.a}-${d.b}`} className={best && (d.a === best.id || d.b === best.id) ? styles.mark : styles.faint} d={`M${x} ${y(d.y1)}C${x + 190} ${y(d.y1)} ${x + 190} ${y(d.y2)} ${x + 380} ${y(d.y2)}`} />
  )
  // The marked lines go last, over the others.
  const touching = (d: { a: string; b: string }) => Number(Boolean(best && (d.a === best.id || d.b === best.id)))
  return {
    caption: `${map.sources.length} courses and subjects on the left, ${map.skills.length} skills in the middle, ${map.projects.length} projects on the right.${best ? ` The gold lines pass through ${best.label}.` : ''}`,
    drawing: (
      <Sheet fit="xMidYMid slice">
        {[...map.left].sort((a, b) => touching(a) - touching(b)).map((d) => line(d, 10))}
        {[...map.right].sort((a, b) => touching(a) - touching(b)).map((d) => line(d, 410))}
        {map.skills.map((skill, index) => (
          <circle key={skill.id} className={skill.id === best?.id ? styles.dotMark : styles.dot} cx="400" cy={y(((index + 0.5) / map.skills.length) * 1000)} r={skill.id === best?.id ? 5 : 2} />
        ))}
      </Sheet>
    ),
  }
}

/** A programme as it was taken: every course on the day it was finished, a step up for every skill it added. */
export function programmeOpening(courses: Parameters<typeof climbOf>[0]): Opening | null {
  const [left, top, wide, high] = [LEFT + 40, 70, W - LEFT - 80, H - 170]
  const climb = climbOf(courses, wide, high)
  if (!climb) return null
  const at = (point: { x: number; y: number }) => `${(left + point.x).toFixed(1)} ${(top + point.y).toFixed(1)}`
  const most = climb.points.reduce((best, point) => (point.adds > best.adds ? point : best), climb.points[0])
  return {
    caption: `${numberInWords(courses.length).replace(/^./, (first) => first.toUpperCase())} courses, each on the day I finished it. A step up is a skill the earlier ones did not have; the gold one added the most.`,
    drawing: (
      <Sheet>
        <path className={styles.faint} d={`M${left - 40} ${top + high + 24}H${W}`} />
        {climb.months.map((month) => (
          <g key={month.label}>
            <path className={styles.faint} d={`M${(left + month.x).toFixed(1)} ${top + high + 24}v10`} />
            <text className={styles.year} x={(left + month.x + 6).toFixed(1)} y={top + high + 48}>
              {month.label}
            </text>
          </g>
        ))}
        {climb.points.map((point, index) => (
          <path key={index} className={point === most ? styles.mark : styles.faint} d={`M${at(point)}V${top + high + 24}`} />
        ))}
        <path className={styles.line} d={`M${at({ x: 0, y: high })}${climb.points.map((point) => `H${(left + point.x).toFixed(1)}V${(top + point.y).toFixed(1)}`).join('')}`} />
        {climb.points.map((point, index) => (
          <circle key={index} className={point === most ? styles.dotMark : styles.dotInk} cx={(left + point.x).toFixed(1)} cy={(top + point.y).toFixed(1)} r={point === most ? 5 : 3} />
        ))}
      </Sheet>
    ),
  }
}

/** What a programme taught, and where it goes: skills on the left, what calls on them on the right. */
export function teachingOpening(map: LearningMap): Opening | null {
  // A few lines are no drawing.
  if (map.skills.length < 4 || map.right.length < 6) return null
  const best = busiestSkill(map)
  const y = (value: number) => (value / 1000) * (H - 40) + 20
  const lines = [...map.right].sort((a, b) => Number(a.a === best?.id) - Number(b.a === best?.id))
  return {
    caption: `The ${numberInWords(map.skills.length)} skills it taught, and on the right ${numberInWords(map.projects.length)} projects, designs and roles that call on them.${best ? ` The gold lines leave from ${best.label}.` : ''}`,
    drawing: (
      <Sheet>
        {lines.map((d) => (
          <path key={`${d.a}-${d.b}`} className={d.a === best?.id ? styles.mark : styles.line} d={`M${LEFT + 60} ${y(d.y1)}C${LEFT + 330} ${y(d.y1)} ${LEFT + 330} ${y(d.y2)} ${W - 40} ${y(d.y2)}`} />
        ))}
        {map.skills.map((skill, index) => (
          <circle key={skill.id} className={skill.id === best?.id ? styles.dotMark : styles.dotInk} cx={LEFT + 60} cy={y(((index + 0.5) / map.skills.length) * 1000)} r={skill.id === best?.id ? 5 : 3} />
        ))}
        {map.projects.map((project, index) => (
          <circle key={project.id} className={styles.dotInk} cx={W - 40} cy={y(((index + 0.5) / map.projects.length) * 1000)} r="3" />
        ))}
      </Sheet>
    ),
  }
}

/** Twenty intervals around one truth. */
export function researchOpening(): Opening {
  const rows = intervals()
  const misses = rows.filter((row) => row.misses).length
  const x = (value: number) => 480 - value * 96
  return {
    caption: `Twenty measurements of one true value, each with its 95% interval. ${misses === 1 ? 'One of them misses' : `${misses} of them miss`}. That is what 95% means.`,
    drawing: (
      <Sheet>
        <path className={styles.dashed} d={`M480 10V${H - 10}`} />
        {rows.map((row, index) => {
          const y = 24 + index * ((H - 48) / (rows.length - 1))
          return (
            <g key={index}>
              <path className={row.misses ? styles.mark : styles.line} d={`M${x(row.at + row.half).toFixed(1)} ${y.toFixed(1)}H${x(row.at - row.half).toFixed(1)}M${x(row.at - row.half).toFixed(1)} ${(y - 4).toFixed(1)}v8M${x(row.at + row.half).toFixed(1)} ${(y - 4).toFixed(1)}v8`} />
              <circle className={row.misses ? styles.dotMark : styles.dotInk} cx={x(row.at).toFixed(1)} cy={y.toFixed(1)} r={row.misses ? 5 : 3} />
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** One project's own drawing, large, leaving the page on the right. */
export function projectOpening(figure: ProjectFigureKey): Opening {
  const idea = PROJECT_FIGURES.find((entry) => entry.value === figure)?.label ?? ''
  return {
    caption: `${idea}.`,
    drawing: (
      <Sheet fit="xMaxYMid slice">
        <g className={styles.plate}>
          <svg x={LEFT + 20} y="30" width={W - LEFT + 60} height={H - 60} viewBox="0 0 320 200" preserveAspectRatio="xMinYMid meet">
            <ProjectFigure figure={figure} bare />
          </svg>
        </g>
      </Sheet>
    ),
  }
}

// ---------------------------------------------------------------------------
// The rooms (ADR-0021): one drawing per subject, chosen in the Control Room.

/** Requests cross the layers of AXIIS; one waits at the gate. */
function requests(): Opening {
  const layers = [90, 175, 260, 345, 430]
  const next = sequence(7)
  const paths = range(26).map((index) => {
    const start = LEFT + 20 + index * 24
    const stops = index % 9 === 4
    const depth = stops ? 3 : 2 + Math.floor(next() * 4)
    let x = start
    let d = `M${x} 30`
    for (const y of layers.slice(0, depth)) {
      const to = Math.max(LEFT, Math.min(W - 12, x + (next() - 0.5) * 70))
      d += `C${x} ${y - 30} ${to} ${y - 55} ${to} ${y}`
      x = to
    }
    return { d: stops ? d : `${d}V${layers[Math.min(depth, 4)] + (depth > 4 ? 60 : 0)}`, stops, x, y: layers[depth - 1] }
  })
  return {
    caption: 'Requests on their way down through the layers. The bright ones have reached the gate, and wait there for a person.',
    drawing: (
      <Sheet>
        {layers.map((y, index) => (
          <path key={y} className={index === 2 ? styles.line : styles.faint} d={`M${LEFT} ${y}H${W}`} strokeWidth={index === 2 ? 3 : undefined} />
        ))}
        {paths.map((path, index) => (
          <path key={index} className={path.stops ? styles.mark : styles.line} d={path.d} />
        ))}
        {paths.filter((path) => path.stops).map((path) => (
          <circle key={path.x} className={styles.dotMark} cx={path.x} cy={path.y} r="6" />
        ))}
      </Sheet>
    ),
  }
}

/** A bid, an ask, and the space between them. */
function quotes(): Opening {
  const next = sequence(21)
  let price = 0
  const steps = range(110).map(() => {
    price = price * 0.985 + normal(next) * 13
    return { price, half: 9 + Math.abs(normal(next)) * 7 }
  })
  const x = (index: number) => LEFT + (index / (steps.length - 1)) * (W - LEFT)
  const y = (value: number) => 260 - value * 1.5
  const stairs = (value: (step: (typeof steps)[number]) => number) => steps.map((step, index) => `${index === 0 ? 'M' : 'H'}${x(index).toFixed(1)}${index === 0 ? ' ' : 'V'}${y(value(step)).toFixed(1)}`).join('')
  return {
    caption: 'What buyers pay above, what sellers get below. The bright line runs between them: the price in most charts, at which nobody traded.',
    drawing: (
      <Sheet fit="xMaxYMid slice">
        {steps.map((step, index) => (
          <path key={index} className={styles.faint} d={`M${x(index).toFixed(1)} ${y(step.price + step.half).toFixed(1)}V${y(step.price - step.half).toFixed(1)}`} />
        ))}
        <path className={styles.line} d={stairs((step) => step.price + step.half)} />
        <path className={styles.line} d={stairs((step) => step.price - step.half)} />
        <path className={styles.mark} d={stairs((step) => step.price)} />
      </Sheet>
    ),
  }
}

/** Records that each hold the mark of the one before. */
function chain(): Opening {
  const place = (index: number) => ({ x: LEFT + 30 + (index % 4) * 158, y: 60 + Math.floor(index / 4) * 150 })
  const next = sequence(3)
  return {
    caption: 'Each record carries the fingerprint of the one before it. Change one, and every record after it stops matching.',
    drawing: (
      <Sheet>
        {range(12).map((index) => {
          const { x, y } = place(index)
          const after = place(index + 1)
          const broken = index >= 9
          return (
            <g key={index}>
              <rect className={broken ? styles.dashed : styles.line} x={x} y={y} width="112" height="96" />
              {range(4).map((row) => (
                <path key={row} className={styles.faint} d={`M${x + 12} ${y + 18 + row * 14}h${40 + next() * 46}`} />
              ))}
              <path className={index === 8 ? styles.mark : styles.line} d={`M${x + 12} ${y + 82}${range(11).map((bit) => `m${bit === 0 ? 0 : 8} 0v${-4 - Math.floor(next() * 9)}M${x + 12 + bit * 8} ${y + 82}`).join('')}`} />
              {index < 11 ? <path className={broken ? styles.dashed : styles.line} d={index % 4 === 3 ? `M${x + 56} ${y + 96}v27H${after.x + 56}v27` : `M${x + 112} ${y + 48}h46`} /> : null}
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** Fifty lines of pure chance; the best of them is always gold. */
function tries(): Opening {
  const all = strategies(50, 12).map((returns) => runningTotal(returns))
  const best = all.reduce((top, line) => (line[WEEKS.shown] > top[WEEKS.shown] ? line : top))
  const x = (index: number) => LEFT + (index / (WEEKS.shown + WEEKS.kept)) * (W - LEFT)
  const y = (value: number) => 236 - value * 6.6
  return {
    caption: 'Fifty lines drawn by chance. The bright one is the best of them up to the dashed line. After it, nothing is left of the talent.',
    drawing: (
      <Sheet fit="xMaxYMid slice">
        {all.filter((line) => line !== best).map((line, index) => (
          <path key={index} className={styles.faint} d={linePath(line, { x, y })} />
        ))}
        <path className={styles.dashed} d={`M${x(WEEKS.shown)} 40V420`} />
        <path className={styles.mark} d={linePath(best, { x, y })} />
      </Sheet>
    ),
  }
}

/** A field of people; the asked ones stand for circles of different sizes. */
function field(): Opening {
  const next = sequence(9)
  const asked = range(9).map((index) => ({ x: LEFT + 60 + ((index * 217) % 590), y: 60 + ((index * 151) % 410), r: 18 + next() * 62 }))
  return {
    caption: 'A few people are asked, and each one answers for many. The circles are how many. Counting answers without them is counting the wrong thing.',
    drawing: (
      <Sheet fit="xMaxYMid slice">
        {range(20).flatMap((row) => range(26).map((column) => <circle key={`${row}-${column}`} className={styles.dot} cx={LEFT + column * 26} cy={12 + row * 26} r="1.6" />))}
        {asked.map(({ x, y, r }) => (
          <g key={x}>
            <circle className={styles.line} cx={x} cy={y} r={r.toFixed(1)} />
            <circle className={styles.dotMark} cx={x} cy={y} r="4" />
          </g>
        ))}
      </Sheet>
    ),
  }
}

/** The same two events, in both orders. */
function orders(): Opening {
  return {
    caption: 'The same two events in both orders. A survey that asks once sees only the right-hand edge, where the two lives look alike.',
    drawing: (
      <Sheet>
        {[170, 350].map((y, row) => (
          <g key={y}>
            <path className={styles.line} d={`M${LEFT} ${y}H740`} />
            {range(30).map((tick) => (
              <path key={tick} className={styles.faint} d={`M${LEFT + tick * 20} ${y - 5}v10`} />
            ))}
            {[330, 540].map((x, index) => {
              const first = (index + row) % 2 === 0
              return first ? <circle key={x} className={styles.dotMark} cx={x} cy={y} r="13" /> : <rect key={x} className={styles.fillInk} x={x - 12} y={y - 12} width="24" height="24" />
            })}
            <path className={styles.line} d={`M352 ${y - 34}C400 ${y - 70} 470 ${y - 70} 518 ${y - 34}m-14 -2l14 2l-4 -14`} />
          </g>
        ))}
        <path className={styles.dashed} d="M740 90V430" />
      </Sheet>
    ),
  }
}

/** A path of decisions; what was turned down ends where it was turned down. */
function fork(): Opening {
  const next = sequence(17)
  const step = (W - LEFT - 40) / 7
  let y = 260
  let taken = `M${LEFT} ${y}`
  const refused: string[] = []
  const at: { x: number; y: number }[] = []
  for (const index of range(7)) {
    const x = LEFT + index * step
    const side = index % 2 === 0 ? -1 : 1
    const to = y + side * (26 + next() * 40)
    at.push({ x: x + 14, y })
    taken += `H${x + 14}C${x + 46} ${y} ${x + 40} ${to.toFixed(1)} ${x + step - 6} ${to.toFixed(1)}`
    for (const branch of range(index % 3 === 1 ? 3 : 2)) {
      const far = y - side * (46 + branch * 44 + next() * 34)
      refused.push(`M${x + 14} ${y.toFixed(1)}C${x + 50} ${y.toFixed(1)} ${x + 36} ${far.toFixed(1)} ${x + 62 + next() * 26} ${far.toFixed(1)}v-5v10`)
    }
    y = to
  }
  return {
    caption: 'Each fork is a decision. The bright line was taken. The others end where they were turned down.',
    drawing: (
      <Sheet>
        {refused.map((d) => (
          <path key={d} className={styles.line} d={d} />
        ))}
        <path className={styles.mark} d={`${taken}H${W}`} />
        {at.map((point) => (
          <circle key={point.x} className={styles.dotMark} cx={point.x} cy={point.y.toFixed(1)} r="4" />
        ))}
      </Sheet>
    ),
  }
}

/** Ten kinds of memory along time, and one of them reached again. */
function memory(): Opening {
  const next = sequence(5)
  const rows = range(10).map((row) => ({ y: 62 + row * 44, marks: range(5 + Math.floor(next() * 22)).map(() => LEFT + 20 + next() * (W - LEFT - 40)) }))
  const [from, to] = [{ x: 760, y: rows[7].y }, { x: 316, y: rows[3].y }]
  return {
    caption: 'Ten kinds of memory as ten lines, the oldest on the left. The bright line is something old, found again.',
    drawing: (
      <Sheet>
        {rows.map(({ y, marks }) => (
          <g key={y}>
            <path className={styles.faint} d={`M${LEFT} ${y}H${W}`} />
            {marks.map((x) => (
              <path key={x} className={styles.line} d={`M${x.toFixed(1)} ${y - 8}v16`} />
            ))}
          </g>
        ))}
        <path className={styles.mark} d={`M${from.x} ${from.y}C${from.x - 140} ${from.y} ${to.x + 200} ${to.y} ${to.x} ${to.y}`} />
        <circle className={styles.dotMark} cx={from.x} cy={from.y} r="4" />
        <circle className={styles.dotMark} cx={to.x} cy={to.y} r="6" />
      </Sheet>
    ),
  }
}

/** Everything may be tried on one side of the line; nothing crosses it. */
function boundary(): Opening {
  const next = sequence(29)
  const wall = 690
  return {
    caption: 'Many ways to ask for the same thing. At the line every one of them turns back.',
    drawing: (
      <Sheet>
        {range(22).map((index) => {
          const y = 44 + index * 20
          const reach = wall - 6 - (index === 12 ? 0 : next() * 90)
          const bend = 14 + next() * 26
          return <path key={index} className={index === 12 ? styles.mark : styles.line} d={`M${LEFT + next() * 80} ${y}H${(reach - bend).toFixed(1)}a7 7 0 0 1 0 14H${(reach - bend - 40 - next() * 120).toFixed(1)}`} />
        })}
        <path className={styles.fillInk} d={`M${wall} 24h5v472h-5Z`} />
      </Sheet>
    ),
  }
}

/** One block, and the same block as three with one line between them. */
function parts(): Opening {
  const grid = (x: number, y: number, columns: number, rows: number) => (
    <path
      className={styles.line}
      d={`${range(columns + 1).map((column) => `M${x + column * 22} ${y}v${rows * 22}`).join('')}${range(rows + 1).map((row) => `M${x} ${y + row * 22}h${columns * 22}`).join('')}`}
    />
  )
  return {
    caption: 'One block, and the same block as three. What passes between them has to use the bright line.',
    drawing: (
      <Sheet>
        {grid(LEFT + 30, 172, 8, 8)}
        <path className={styles.dashed} d="M384 260H450" />
        {grid(520, 62, 9, 3)}
        {grid(520, 216, 9, 4)}
        {grid(520, 392, 9, 3)}
        <path className={styles.mark} d="M619 128V216M619 304V392" />
      </Sheet>
    ),
  }
}

/** Two rounds, two groups: the line between the groups moves. */
function split(): Opening {
  const [top, height] = [70, 380]
  const [first, second] = [top + height * 0.7, top + height * 0.5]
  return {
    caption: 'Two rounds of a survey. The bright line divides two groups. When it moves, the total moves, even if nobody’s life changed.',
    drawing: (
      <Sheet>
        {range(39).map((line) => {
          const share = line / 38
          return <path key={line} className={styles.faint} d={`M262 ${(top + share * height).toFixed(1)}C420 ${(top + share * height).toFixed(1)} 520 ${(share <= 0.7 ? top + (share / 0.7) * height * 0.5 : second + ((share - 0.7) / 0.3) * height * 0.5).toFixed(1)} 678 ${(share <= 0.7 ? top + (share / 0.7) * height * 0.5 : second + ((share - 0.7) / 0.3) * height * 0.5).toFixed(1)}`} />
        })}
        <path className={styles.fillFaint} d={`M216 ${top}h46V${first}h-46ZM678 ${top}h46V${second}h-46Z`} />
        <path className={styles.fillInk} d={`M216 ${first}h46V${top + height}h-46ZM678 ${second}h46V${top + height}h-46Z`} />
        <path className={styles.mark} d={`M216 ${first}H262C420 ${first} 520 ${second} 678 ${second}H724`} />
      </Sheet>
    ),
  }
}

/** Shelves of objects, and the place one of them has just left. */
function shelf(): Opening {
  const next = sequence(23)
  return {
    caption: 'Shelves, and one empty place. The bright outline is the object somebody has just taken.',
    drawing: (
      <Sheet>
        {range(5).map((row) => {
          const floor = 110 + row * 90
          return (
            <g key={row}>
              <path className={styles.line} d={`M${LEFT} ${floor}H760`} />
              {range(10).map((place) => {
                const [width, height] = [24 + next() * 24, 26 + next() * 40]
                const x = LEFT + 22 + place * 59
                const taken = row === 2 && place === 6
                return <path key={place} className={taken ? styles.mark : styles.faint} d={taken ? `M${x} ${floor}v-58h42v58` : `M${x.toFixed(1)} ${floor}v${(-height).toFixed(1)}h${width.toFixed(1)}v${height.toFixed(1)}`} />
              })}
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** Versions of one page, and the copy that was fixed. */
function pages(): Opening {
  return {
    caption: 'Draft behind draft of the same page. The bright one is the copy that was fixed. The others can go on changing.',
    drawing: (
      <Sheet>
        {range(9).map((version) => {
          const [x, y] = [250 + version * 38, 40 + version * 18]
          const fixed = version === 5
          return (
            <g key={version}>
              <path className={fixed ? styles.mark : version < 5 ? styles.faint : styles.line} d={`M${x} ${y}h210v270h-210Z`} />
              {fixed ? range(7).map((line) => <path key={line} className={styles.line} d={`M${x + 24} ${y + 40 + line * 28}h${line % 3 === 2 ? 96 : 162}`} />) : null}
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** One square for each kilobyte of script, before and after (ADR-0023). */
function weight(): Opening {
  const squares = (count: number, x: number) => range(count).map((square) => `M${x + (square % 12) * 22} ${466 - Math.floor(square / 12) * 28}h15v-15h-15Z`).join('')
  return {
    caption: 'One square for each kilobyte of script on the homepage: 168 before, 24 after.',
    drawing: (
      <Sheet>
        <path className={styles.line} d={squares(168, LEFT + 10)} />
        <path className={styles.mark} d={squares(24, 500)} />
        <path className={styles.dashed} d="M150 478H764" />
      </Sheet>
    ),
  }
}

/** The way that was planned, and the way that was taken. */
function turns(): Opening {
  return {
    caption: 'The dashed line is the way I had planned. The bright one is the way I went.',
    drawing: (
      <Sheet>
        <path className={styles.dashed} d="M150 440L740 90" />
        {range(6).map((ring) => (
          <circle key={ring} className={styles.faint} cx="740" cy="90" r={14 + ring * 15} />
        ))}
        <path className={styles.mark} d="M150 440H300a28 28 0 0 0 28 -28V250a28 28 0 0 1 28 -28H470a28 28 0 0 1 28 28V330a28 28 0 0 0 28 28H612a28 28 0 0 0 28 -28V118a28 28 0 0 1 28 -28H740" />
        {[
          [328, 330],
          [414, 222],
          [498, 290],
          [640, 210],
        ].map(([x, y]) => (
          <circle key={x} className={styles.dotInk} cx={x} cy={y} r="4" />
        ))}
        <circle className={styles.dotMark} cx="740" cy="90" r="6" />
      </Sheet>
    ),
  }
}

/** The drawing the owner chose for a room, or its project's own. */
export function roomOpening(drawing: string, figure: ProjectFigureKey | null): Opening | null {
  const made: Record<string, () => Opening> = { requests, quotes, chain, tries, field, orders, fork, memory, boundary, parts, split, shelf, pages, weight, turns }
  if (drawing === 'none') return null
  return made[drawing]?.() ?? (figure ? projectOpening(figure) : null)
}

/** The owner's own periods, side by side. With `focus`, one of them is the subject, and what ran beside it stays bright. */
export function experienceOpening(journey: Journey, focus?: string): Opening {
  const subject = journey.bars.find((bar) => bar.id === focus)
  const beside = new Set(subject?.overlaps)
  const look = (bar: Journey['bars'][number]) => {
    if (subject) return bar === subject ? styles.fillMark : beside.has(bar.id) ? styles.fillInk : styles.fillFaint
    return bar.kind === 'work' ? styles.fillMark : bar.kind === 'study' ? styles.fillInk : styles.fillFaint
  }
  const x = (month: number) => LEFT + (month / Math.max(1, journey.months)) * (W - LEFT - 10)
  const step = (H - 90) / Math.max(1, journey.bars.length)
  const height = Math.min(11, step * 0.42)
  return {
    caption: subject
      ? beside.size > 0
        ? 'In gold, this one. Brighter than the rest, what ran at the same time.'
        : 'In gold, this one, among everything else on the record.'
      : `${numberInWords(journey.years.length).replace(/^./, (letter) => letter.toUpperCase())} years on one line of time. Work in gold; everything beside it is study and training.`,
    drawing: (
      <Sheet>
        {journey.years.map((year, index) => (
          <g key={year}>
            <path className={styles.faint} d={`M${x(index * 12).toFixed(1)} 40V${H - 20}`} />
            <text className={styles.year} x={(x(index * 12) + 6).toFixed(1)} y="50">
              {year}
            </text>
          </g>
        ))}
        {journey.bars.map((bar, index) => {
          const y = 74 + index * step
          return (
            <g key={bar.id}>
              <rect className={look(bar)} x={x(bar.start).toFixed(1)} y={y.toFixed(1)} width={Math.max(3, x(bar.start + bar.length) - x(bar.start)).toFixed(1)} height={height.toFixed(1)} />
              {bar.soft > 0 ? <path className={styles.dashed} d={`M${x(bar.start + bar.length).toFixed(1)} ${(y + height / 2).toFixed(1)}H${x(bar.start + bar.length + bar.soft).toFixed(1)}`} /> : null}
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** Skills along one line; an arc where the same projects need two of them. */
export function skillsOpening(skills: { slug: string; name: string }[], projects: { skills: string[] }[]): Opening {
  const used = skills.filter((skill) => projects.some((project) => project.skills.includes(skill.slug)))
  const pairs = skillPairs(used.map((skill) => skill.slug), projects).slice(0, 90)
  const strongest = pairs[0]
  const x = (place: number) => W - 24 - (place / Math.max(1, used.length - 1)) * (W - 124)
  const base = H - 60
  return {
    caption: strongest
      ? `Each point is a skill. An arc joins two that the same projects need. The gold arc is the closest pair: ${used[strongest.a].name} and ${used[strongest.b].name}.`
      : 'Each point is a skill.',
    drawing: (
      <Sheet>
        <path className={styles.line} d={`M100 ${base}H${W - 24}`} />
        {[...pairs].reverse().map((pair) => {
          const [from, to] = [x(pair.b), x(pair.a)]
          const r = (to - from) / 2
          return <path key={`${pair.a}-${pair.b}`} className={pair === strongest ? styles.mark : pair.weight > 2 ? styles.line : styles.faint} d={`M${from.toFixed(1)} ${base}A${r.toFixed(1)} ${Math.min(r, base - 20).toFixed(1)} 0 0 1 ${to.toFixed(1)} ${base}`} />
        })}
        {used.map((skill, index) => (
          <circle key={skill.slug} className={strongest && (index === strongest.a || index === strongest.b) ? styles.dotMark : styles.dotInk} cx={x(index).toFixed(1)} cy={base} r="3" />
        ))}
      </Sheet>
    ),
  }
}

/** Engine turning, as on a certificate. */
export function credentialsOpening(): Opening {
  return {
    caption: 'Engine turning: the pattern engravers put on certificates because it is so hard to copy by hand.',
    drawing: (
      <Sheet>
        {range(18).map((turn) => (
          <path key={`o${turn}`} className={turn === 0 ? styles.mark : styles.faint} d={guilloche(520, 260, 190 - turn * 1.4, 30, 12, (turn / 18) * 2 * Math.PI)} />
        ))}
        {range(12).map((turn) => (
          <path key={`i${turn}`} className={styles.line} d={guilloche(520, 260, 92, 22, 8, (turn / 12) * 2 * Math.PI, 240)} />
        ))}
        {range(3).map((ring) => (
          <circle key={ring} className={styles.line} cx="520" cy="260" r={226 + ring * 5} />
        ))}
        {range(9).map((line) => (
          <path key={`w${line}`} className={styles.faint} d={`M0 ${212 + line * 12}${range(20).map((wave) => `q${290 / 40} ${wave % 2 ? 9 : -9} ${290 / 20} 0`).join('')}`} />
        ))}
      </Sheet>
    ),
  }
}

/** Contour lines of a few invented hills. */
export function aboutOpening(): Opening {
  const hills = [
    [560, 190, 150, 1],
    [330, 360, 120, 0.72],
    [720, 420, 130, 0.66],
    [180, 130, 110, 0.5],
    [440, 60, 90, 0.4],
  ] as const
  const height = (x: number, y: number) => hills.reduce((sum, [cx, cy, spread, tall]) => sum + tall * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * spread * spread)), 0) + 0.03 * Math.sin(x / 47) * Math.cos(y / 39)
  const levels = range(15).map((index) => 0.16 + index * 0.068)
  return {
    caption: 'Hills that exist only in a formula, drawn as a map would. Kigali has the real ones.',
    drawing: (
      <Sheet fit="xMaxYMid slice">
        {contours(height, W, H, 8, levels).map((d, index) => (
          <path key={index} className={index === 12 ? styles.mark : index % 4 === 0 ? styles.line : styles.faint} d={d} />
        ))}
      </Sheet>
    ),
  }
}

/** A day, with the two hours between Kigali and UTC marked. */
export function contactOpening(): Opening {
  const at = (hour: number, r: number) => {
    const angle = (hour / 24) * 2 * Math.PI - Math.PI / 2
    return `${(560 + r * Math.cos(angle)).toFixed(1)} ${(260 + r * Math.sin(angle)).toFixed(1)}`
  }
  return {
    caption: 'One day as a circle. The gold arc is the two hours Kigali runs ahead of UTC, in every season.',
    drawing: (
      <Sheet>
        {[120, 150, 210].map((r) => (
          <circle key={r} className={styles.faint} cx="560" cy="260" r={r} />
        ))}
        {range(96).map((tick) => (
          <path key={tick} className={tick % 4 === 0 ? styles.line : styles.faint} d={`M${at(tick / 4, tick % 4 === 0 ? 186 : 198)}L${at(tick / 4, 210)}`} />
        ))}
        <path className={styles.line} d={`M${at(0, 60)}L${at(0, 178)}`} />
        <path className={styles.mark} d={`M${at(2, 60)}L${at(2, 178)}M${at(0, 150)}A150 150 0 0 1 ${at(2, 150)}`} />
        <circle className={styles.dotMark} cx="560" cy="260" r="4" />
      </Sheet>
    ),
  }
}

/** Handles on rails, one of them being moved. */
export function exhibitsOpening(): Opening {
  const next = sequence(11)
  return {
    caption: 'Handles on rails. The bright one is waiting for you.',
    drawing: (
      <Sheet>
        {range(13).map((rail) => {
          const y = 40 + rail * 36
          const at = LEFT + 60 + next() * 520
          const mine = rail === 6
          return (
            <g key={rail}>
              <path className={styles.faint} d={`M${LEFT} ${y}H760`} />
              <path className={mine ? styles.mark : styles.line} d={`M${LEFT} ${y}H${at.toFixed(1)}`} />
              <circle className={mine ? styles.dotMark : styles.dotInk} cx={at.toFixed(1)} cy={y} r={mine ? 11 : 6} />
            </g>
          )
        })}
      </Sheet>
    ),
  }
}

/** Lines of writing; one word is taken out and said again, shorter. */
export function wordsOpening(): Opening {
  const next = sequence(17)
  const line = (y: number, from: number, to: number) => {
    const parts: string[] = []
    let x = from
    while (x < to) {
      const length = Math.min(to - x, 18 + next() * 74)
      parts.push(`M${x.toFixed(1)} ${y}h${length.toFixed(1)}`)
      x += length + 12
    }
    return parts.join('')
  }
  return {
    caption: 'A page full of words. One of them is taken out and said again, shorter.',
    drawing: (
      <Sheet>
        {range(12).map((row) => (
          <path key={row} className={row === 5 ? styles.line : styles.faint} d={row === 5 ? `${line(64 + row * 34, LEFT, 350)}${line(64 + row * 34, 520, 740)}` : line(64 + row * 34, LEFT, 740)} />
        ))}
        <path className={styles.mark} d="M362 234h146M435 234v48M400 282h70" />
      </Sheet>
    ),
  }
}

/** One sheet, and the lines that do not fit on it. */
export function cvOpening(): Opening {
  const next = sequence(41)
  const [left, top, width, height] = [360, 40, 311, 440]
  const lines = (from: number, to: number, y: number) => {
    let d = ''
    for (let x = from; x < to; ) {
      const length = Math.min(to - x, 16 + next() * 60)
      d += `M${x.toFixed(1)} ${y}h${length.toFixed(1)}`
      x += length + 10
    }
    return d
  }
  return {
    caption: 'One sheet of paper, and everything that did not fit on it. The rest of this site is the rest.',
    drawing: (
      <Sheet>
        {range(27).map((row) => {
          const y = 20 + row * 18.5
          const inside = y > top + 24 && y < top + height - 14
          return (
            <g key={row}>
              <path className={styles.faint} d={inside ? `${lines(LEFT - 60, left - 14, y)}${lines(left + width + 14, 790, y)}` : lines(LEFT - 60, 790, y)} />
              {inside ? <path className={styles.line} d={lines(left + 28, left + 28 + (row % 4 === 1 ? 110 : 250), y)} /> : null}
            </g>
          )
        })}
        <path className={styles.mark} d={`M${left} ${top}h${width}v${height}h-${width}Z`} />
      </Sheet>
    ),
  }
}

/** One page in seven versions, from the first to the one that stays. */
export function writingOpening(): Opening {
  const next = sequence(29)
  const drafts = [22, 19, 17, 13, 10, 7, 4]
  return {
    caption: 'One page in seven versions. The last one says it in four lines.',
    drawing: (
      <Sheet>
        {drafts.map((lines, draft) => {
          const x = LEFT + 10 + draft * 88
          return (
            <path
              key={draft}
              className={draft === drafts.length - 1 ? styles.mark : draft > 3 ? styles.line : styles.faint}
              d={range(lines)
                .map((line) => `M${x} ${52 + line * 19}h${(line === lines - 1 ? 24 + next() * 20 : 52 + next() * 18).toFixed(1)}`)
                .join('')}
            />
          )
        })}
      </Sheet>
    ),
  }
}

/** The article itself, seen from far away: one line for each paragraph. */
export function articleOpening(shape: number[]): Opening | null {
  const paragraphs = shape.filter((length) => length > 0)
  if (paragraphs.length < 4) return null
  const longest = Math.max(...paragraphs)
  const step = Math.min(24, (H - 70) / shape.length)
  const top = (H - step * shape.length) / 2
  const last = shape.lastIndexOf(longest)
  return {
    caption: 'This article from far away: one line for each paragraph, as long as the paragraph is. A dot is a heading. The bright line is the longest.',
    drawing: (
      <Sheet>
        {shape.map((length, index) => {
          const y = (top + step * (index + 0.5)).toFixed(1)
          return length === 0 ? (
            <circle key={index} className={styles.dotInk} cx={LEFT + 60} cy={y} r="3.5" />
          ) : (
            <path key={index} className={index === last ? styles.mark : styles.line} d={`M${LEFT + 60} ${y}h${Math.max(10, (length / longest) * 540).toFixed(1)}`} />
          )
        })}
      </Sheet>
    ),
  }
}

/** The published decisions as sheets, one on the other, and the site that rests on them. */
export function colophonOpening(decisions: number): Opening | null {
  if (decisions < 2) return null
  const sheets = Math.min(decisions, 16)
  const gap = Math.min(34, 200 / sheets)
  const sheet = (y: number) => `M470 ${y}l250 74-250 74-250-74z`
  const top = 60
  return {
    caption: `${decisions > sheets ? 'The latest' : 'The'} ${numberInWords(sheets)} decisions published below, one sheet each, and on top the site that rests on them.`,
    drawing: (
      <Sheet>
        {range(sheets).map((index) => (
          <path key={index} className={styles.faint} d={sheet(top + 46 + (sheets - 1 - index) * gap)} />
        ))}
        <path className={styles.mark} d={sheet(top)} />
      </Sheet>
    ),
  }
}

/** Two sets of paths, and the places where they meet. */
export function compareOpening(): Opening {
  return {
    caption: 'Two ways through the same field. The bright point is where they meet.',
    drawing: (
      <Sheet>
        {range(9).map((index) => (
          <path key={`a${index}`} className={index === 4 ? styles.line : styles.faint} d={`M${LEFT} ${10 + index * 26}C${LEFT + 220} ${20 + index * 26} 520 ${160 + index * 34} 790 ${210 + index * 34}`} />
        ))}
        {range(9).map((index) => (
          <path key={`b${index}`} className={index === 4 ? styles.line : styles.faint} d={`M${LEFT} ${270 + index * 26}C${LEFT + 220} ${240 + index * 26} 520 ${90 + index * 30} 790 ${20 + index * 30}`} />
        ))}
        <circle className={styles.dotMark} cx="470" cy="260" r="8" />
      </Sheet>
    ),
  }
}
