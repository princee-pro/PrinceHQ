import Link from 'next/link'

import type { LearningMap as Map, MapLine, MapNode } from '@/content/learning-map'

import styles from './learning.module.css'

function Column({ title, nodes, className }: { title: string; nodes: MapNode[]; className?: string }) {
  return (
    <div className={[styles.mapColumn, className ?? ''].join(' ')}>
      <h3 className={styles.mapTitle}>{title}</h3>
      <ul className={styles.mapList}>
        {nodes.map((node) => (
          <li key={node.id} data-map-node={node.id} data-map-links={node.links.join(' ')}>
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
 * Courses, the skills they taught and the projects that use them (S3). Every
 * label is a link, so the map works as three lists without JavaScript; the
 * enhancement layer lights the path of the entry under the pointer or focus.
 * Below 1000 px only the skills show: the page lists the rest below.
 */
export function LearningMap({ map }: { map: Map }) {
  return (
    <div className={styles.map} data-map="">
      <Column title="Courses and subjects" nodes={map.sources} className={styles.mapSources} />
      <Lines lines={map.left} />
      <Column title="Skills" nodes={map.skills} className={styles.mapSkills} />
      <Lines lines={map.right} />
      <Column title="Projects" nodes={map.projects} className={styles.mapProjects} />
    </div>
  )
}
