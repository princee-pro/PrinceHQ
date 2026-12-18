import { useId } from 'react'

import { type ExhibitProps, headings } from '../heading'

import { architecture, edges, layers, nodes } from './data'
import styles from './architecture.module.css'

const nodeWidth = 206
const nodeHeight = 44

export function AxiisArchitecture({ headingLevel }: ExhibitProps = {}) {
  const { Title, Sub } = headings(headingLevel)
  const id = useId()
  const heading = `${id}-heading`
  const caption = `${id}-caption`
  const title = `${id}-title`
  const arrow = `${id}-arrow`

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}>
        <Title id={heading}>{architecture.title}</Title>
        <p id={caption}>{architecture.caption}</p>
      </figcaption>
      {/* The diagram scrolls sideways on narrow screens, so the region is a keyboard
          stop with a visible ring (WCAG 2.1.1; S1-V finding 5). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be focusable to be panned by keyboard */}
      <div className={styles.scroll} role="region" aria-labelledby={heading} tabIndex={0}>
        <svg
          className={styles.diagram}
          viewBox="0 0 800 692"
          role="img"
          aria-labelledby={title}
          aria-describedby={caption}
        >
          <title id={title}>{architecture.title}</title>
          <defs>
            <marker id={arrow} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="5" markerHeight="5" orient="auto">
              <path className={styles.arrowhead} d="M0 0 L8 4 L0 8 Z" />
            </marker>
          </defs>
          {layers.map((layer) => (
            <g key={layer.name}>
              <rect className={styles.layer} x="2" y={layer.y} width="796" height={layer.height} />
              <text className={styles.layerName} x="23" y={layer.y + 23}>{layer.name}</text>
            </g>
          ))}
          {edges.map(({ from, to, path }) => (
            <path
              key={`${from}-${to}`}
              className={styles.edge}
              d={path}
              markerEnd={`url(#${arrow})`}
            />
          ))}
          {Object.entries(nodes).map(([key, node]) => (
            <g className={styles.node} data-node={key} key={key}>
              <rect
                x={node.x - nodeWidth / 2}
                y={node.y}
                width={nodeWidth}
                height={nodeHeight}
                rx="6"
              />
              <text x={node.x} y={node.y + nodeHeight / 2} textAnchor="middle" dominantBaseline="central">
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <details className={styles.alternative}>
        <summary>{architecture.alternative}</summary>
        <div className={styles.transcript}>
          <dl>
            {layers.map((layer) => (
              <div key={layer.name}>
                <dt>{layer.name}</dt>
                {layer.members.map((member) => <dd key={member}>{nodes[member].label}</dd>)}
              </div>
            ))}
            <div>
              <dt>{architecture.outsideTitle}</dt>
              <dd>{nodes.external.label}</dd>
            </div>
          </dl>
          <div>
            <Sub>{architecture.connectionsTitle}</Sub>
            <ul>
              {edges.map(({ from, to }) => (
                <li key={`${from}-${to}`}>{`${nodes[from].label}${architecture.edgePreposition}${nodes[to].label}`}</li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </figure>
  )
}
