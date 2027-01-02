import { DIAGRAM_BASES, labelFor } from '@/content/options'
import type { PublicBlock } from '@/server/public-data'

import { layoutDiagram } from './diagram-layout'
import styles from './diagram.module.css'

type Block = Extract<PublicBlock, { type: 'diagram' }>

const GROUP_CLASSES = [styles.group0, styles.group1, styles.group2, styles.group3]

/** Nodes and edges as server-rendered SVG, with a title, a description and a full text alternative. */
export function Diagram({ block }: { block: Block }) {
  const layout = layoutDiagram(block.graph)
  const titleId = `${block.id}-diagram-title`
  const descId = `${block.id}-diagram-desc`
  const arrowId = `${block.id}-arrow`
  const labelOf = new Map(layout.nodes.map((node) => [node.id, node.label]))

  return (
    <figure className={styles.diagram}>
      {/* Drawn at its own size, so its words stay readable. Where the page is narrower, it scrolls inside its frame. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a region that scrolls has to be reachable by keyboard */}
      <div className={styles.canvas} role="region" aria-label={`Diagram: ${block.title}`} tabIndex={0}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
        >
          <title id={titleId}>{block.title}</title>
          <desc id={descId}>
            {block.description ??
              `${layout.nodes.length} elements and ${layout.edges.length} connections. The text description below lists them all.`}
          </desc>
          <defs>
            <marker
              id={arrowId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path className={styles.arrow} d="M 0 0 L 10 5 L 0 10 z" />
            </marker>
          </defs>
          <g className={styles.edges}>
            {layout.edges.map((edge, index) => (
              <path key={`${edge.from}-${edge.to}-${index}`} d={edge.path} markerEnd={`url(#${arrowId})`} />
            ))}
          </g>
          <g>
            {layout.nodes.map((node) => (
              <g
                key={node.id}
                className={`${styles.node} ${node.groupIndex >= 0 ? GROUP_CLASSES[node.groupIndex % GROUP_CLASSES.length] : ''}`}
              >
                <rect x={node.x} y={node.y} width={node.width} height={node.height} />
                <text x={node.x + node.width / 2} y={node.y + node.height / 2} textAnchor="middle" dominantBaseline="central">
                  {node.label}
                </text>
              </g>
            ))}
          </g>
          <g className={styles.edgeLabels}>
            {layout.edges.map((edge, index) =>
              edge.label ? (
                <text key={`${edge.from}-${edge.to}-${index}`} x={edge.labelX} y={edge.labelY} textAnchor="middle">
                  {edge.label}
                </text>
              ) : null,
            )}
          </g>
        </svg>
      </div>
      <figcaption className={styles.caption}>
        {block.basis ? <p className={styles.basis}>{labelFor(DIAGRAM_BASES, block.basis)}.</p> : null}
        {layout.groups.length > 0 ? (
          <ul className={styles.legend} aria-label="Groups">
            {layout.groups.map((group, index) => (
              <li key={group} className={GROUP_CLASSES[index % GROUP_CLASSES.length]}>
                {group}
              </li>
            ))}
          </ul>
        ) : null}
        <details className={styles.alternative}>
          <summary>Text description of “{block.title}”</summary>
          <h3>Elements</h3>
          <ul>
            {layout.nodes.map((node) => (
              <li key={node.id}>
                {node.label}
                {node.group ? <span className={styles.muted}> ({node.group})</span> : null}
              </li>
            ))}
          </ul>
          <h3>Connections</h3>
          <ul>
            {layout.edges.map((edge, index) => (
              <li key={`${edge.from}-${edge.to}-${index}`}>
                {labelOf.get(edge.from)} → {labelOf.get(edge.to)}
                {edge.label ? <span className={styles.muted}>: {edge.label}</span> : null}
              </li>
            ))}
          </ul>
        </details>
      </figcaption>
    </figure>
  )
}
