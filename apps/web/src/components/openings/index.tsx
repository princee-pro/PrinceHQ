import type { ReactNode } from 'react'

import { ProjectFigure } from '@/components/projects/ProjectFigure'
import { numberInWords } from '@/content/format'
import type { Journey } from '@/content/journey'
import type { LearningMap } from '@/content/learning-map'
import { busiestSkill, contours, guilloche, intervals, projectLinks, skillPairs } from '@/content/openings'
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
