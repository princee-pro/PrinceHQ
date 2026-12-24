import Link from 'next/link'

import type { LearningMap as Map, MapLine, MapNode } from '@/content/learning-map'

import styles from './learning.module.css'

function Column({ title, nodes, className }: { title: string; nodes: MapNode[]; className?: string }) {
  return (
    <div className={[styles.mapColumn, className ?? ''].join(' ')}>
      <h3 className={styles.mapTitle}>{title}</h3>
      <ul className={styles.mapList}>
        {nodes.map((node) => (
          <li key={node.id} data-map-node={node.id} data-map-links={node.links.join(' ')} data-map-group={node.group ?? undefined}>
            {node.href ? <Link href={node.href}>{node.label}</Link> : <span>{node.label}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Lines({ lines }: { lines: MapLine[] }) {
  return (
    <svg className={styles.mapLines} viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {lines.map(({ a, b, y1, y2 }) => (
        <path key={`${a} ${b}`} data-map-line={`${a} ${b}`} d={`M0 ${y1}C50 ${y1} 50 ${y2} 100 ${y2}`} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}

/**
 * The controls of the big map (ADR-0020). Rendered closed: the enhancement
 * layer opens them, because without it they would do nothing.
 */
function Tools({ groups }: { groups: string[] }) {
  return (
    <div className={styles.mapTools} data-map-tools="" hidden>
      <label className={styles.mapFind}>
        <span>Find on the map</span>
        <input type="search" autoComplete="off" spellCheck={false} placeholder="A course, a skill, a project" data-map-find="" />
      </label>
      {groups.length > 1 ? (
        <label className={styles.mapFind}>
          <span>Courses from</span>
          <select data-map-from="" defaultValue="">
            <option value="">Everywhere</option>
            {groups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <button type="button" className={styles.mapButton} data-map-only="" aria-pressed="false">
        Show only the path
      </button>
      <button type="button" className={styles.mapButton} data-map-clear="" disabled>
        Clear
      </button>
      <p className={styles.mapStatus} role="status" data-map-status="">
        Point at anything to see its path. Press the circle beside it to hold it, and hold two to see what connects both.
      </p>
    </div>
  )
}

/**
 * Courses, the skills they taught and the projects that use them (S3). Every
 * label is a link, so the map works as three lists without JavaScript. The
 * enhancement layer lights the path of the entry under the pointer or focus,
 * holds several at once, searches, filters, and folds the map to one path.
 */
export function LearningMap({ map }: { map: Map }) {
  const groups = [...new Set(map.sources.flatMap((source) => source.group ?? []))]
  return (
    <div className={styles.mapShell} data-map-shell="">
      <Tools groups={groups} />
      <div className={styles.map} data-map="" id="map">
        <Column title="Courses and subjects" nodes={map.sources} className={styles.mapSources} />
        <Lines lines={map.left} />
        <Column title="Skills" nodes={map.skills} className={styles.mapSkills} />
        <Lines lines={map.right} />
        <Column title="Projects" nodes={map.projects} className={styles.mapProjects} />
      </div>
    </div>
  )
}

/** The neighbourhood of one record (ADR-0020): the same map, with only what touches it. */
export function ConnectionMap({ map, titles }: { map: Map; titles: { left: string; middle: string; right: string } }) {
  return (
    <div className={`${styles.map} ${styles.mapNear}`} data-map="">
      {map.sources.length > 0 ? <Column title={titles.left} nodes={map.sources} className={styles.mapSources} /> : <span />}
      <Lines lines={map.left} />
      <Column title={titles.middle} nodes={map.skills} className={styles.mapSkills} />
      <Lines lines={map.right} />
      {map.projects.length > 0 ? <Column title={titles.right} nodes={map.projects} className={styles.mapProjects} /> : <span />}
    </div>
  )
}
