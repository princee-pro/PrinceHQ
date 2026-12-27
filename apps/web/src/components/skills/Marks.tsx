import type { SkillEvidence } from '@/server/public-data'

import styles from './marks.module.css'

// What stands behind a skill, one mark for each thing (S20-E): a sheet for a
// course or a subject, a bar for a role, a square for a project, hollow while
// the project is a design. The row says the same in words for a screen reader.

const H = 12
type Kind = 'course' | 'role' | 'project' | 'design'
const WIDTH: Record<Kind, number> = { course: 9, role: 20, project: 11, design: 11 }

function Mark({ kind, x }: { kind: Kind; x: number }) {
  return kind === 'course' ? <path className={styles.course} d={`M${x + 0.5} .5h5.5l2.5 2.5v8.5h-8z`} /> : <rect className={styles[kind]} x={kind === 'design' ? x + 0.75 : x} y={kind === 'design' ? 0.75 : kind === 'role' ? 3 : 0} width={WIDTH[kind] - (kind === 'design' ? 1.5 : 0)} height={kind === 'role' ? 6 : kind === 'design' ? 10.5 : H} />
}

function Drawing({ kinds }: { kinds: Kind[] }) {
  const places = kinds.reduce<number[]>((all, kind, index) => [...all, index === 0 ? 0 : all[index - 1] + WIDTH[kinds[index - 1]] + (kinds[index - 1] === kind || (kinds[index - 1] === 'project' && kind === 'design') ? 3 : 9)], [])
  const width = kinds.length === 0 ? 0 : places[places.length - 1] + WIDTH[kinds[kinds.length - 1]]
  return (
    <svg className={styles.marks} viewBox={`0 0 ${width} ${H}`} width={width} height={H} aria-hidden="true" focusable="false">
      {kinds.map((kind, index) => (
        <Mark key={index} kind={kind} x={places[index]} />
      ))}
    </svg>
  )
}

export function EvidenceMarks({ item }: { item: SkillEvidence }) {
  const many = (kind: Kind, count: number): Kind[] => Array.from({ length: count }, () => kind)
  const built = item.usedIn.filter((project) => project.built).length
  return <Drawing kinds={[...many('course', item.learnedIn.length), ...many('role', item.practisedAt.length), ...many('project', built), ...many('design', item.usedIn.length - built)]} />
}

export function MarksKey() {
  const entries: [Kind, string][] = [['course', 'a course or a subject taught it'], ['role', 'a role used it'], ['project', 'a project that exists uses it'], ['design', 'a design that is not built yet calls for it']]
  return (
    <>
      <ul className={styles.key}>
        {entries.map(([kind, says]) => (
          <li key={kind}>
            <Drawing kinds={[kind]} />
            {says}
          </li>
        ))}
      </ul>
      {/* The one way these marks could be misread. */}
      <p className={styles.not}>More marks mean more records, and not that I am better at it. Nothing here measures how well I know something.</p>
    </>
  )
}
