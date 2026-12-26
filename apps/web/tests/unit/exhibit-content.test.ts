import { describe, expect, it, vi } from 'vitest'

import { layoutDiagram } from '@/components/blocks/diagram-layout'
import { diagramGraphErrors, hasSource, metricsWithoutSource, parseDiagramGraph } from '@/content/exhibit-rules'
import { installedExhibitKeys, resolveExhibit } from '@/server/exhibit-registry'
import { toPublicBlocks } from '@/server/public-data/blocks'

// The block sanitiser lives in the public-data module, whose shared helpers
// import the Payload config; these tests never open a database.
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn() }))

const graph = {
  nodes: [
    { id: 'a', label: 'Alpha', group: 'One' },
    { id: 'b', label: 'Beta', group: 'Two' },
    { id: 'c', label: 'Gamma' },
  ],
  edges: [
    { from: 'a', to: 'b', label: 'feeds' },
    { from: 'b', to: 'c' },
  ],
}

describe('diagram graph rules', () => {
  it('accepts a valid graph and normalises it', () => {
    expect(diagramGraphErrors(graph)).toEqual([])
    expect(parseDiagramGraph(graph)).toEqual({
      nodes: [
        { id: 'a', label: 'Alpha', group: 'One' },
        { id: 'b', label: 'Beta', group: 'Two' },
        { id: 'c', label: 'Gamma', group: null },
      ],
      edges: [
        { from: 'a', to: 'b', label: 'feeds' },
        { from: 'b', to: 'c', label: null },
      ],
    })
  })

  it.each([
    ['not an object', 'graph'],
    ['no nodes', { nodes: [], edges: [] }],
    ['a duplicate id', { nodes: [{ id: 'a', label: 'A' }, { id: 'a', label: 'B' }], edges: [] }],
    ['an edge to an unknown node', { nodes: [{ id: 'a', label: 'A' }], edges: [{ from: 'a', to: 'z' }] }],
    ['a label that is too long', { nodes: [{ id: 'a', label: 'x'.repeat(81) }], edges: [] }],
  ])('rejects %s', (_name, value) => {
    expect(diagramGraphErrors(value).length).toBeGreaterThan(0)
    expect(parseDiagramGraph(value)).toBeNull()
  })
})

describe('metric sources', () => {
  it('treats blank and missing sources as no source', () => {
    expect(hasSource('https://example.com')).toBe(true)
    expect(hasSource('  ')).toBe(false)
    expect(hasSource(undefined)).toBe(false)
  })

  it('lists the 1-based positions of entries without a source', () => {
    expect(metricsWithoutSource([{ source: 'doc' }, { source: '' }, {}, { source: 'x' }])).toEqual([2, 3])
    expect(metricsWithoutSource(undefined)).toEqual([])
  })
})

describe('diagram layout', () => {
  const layout = layoutDiagram(parseDiagramGraph(graph)!)

  it('places every node and draws every edge', () => {
    expect(layout.nodes.map((node) => node.id).sort()).toEqual(['a', 'b', 'c'])
    expect(layout.edges).toHaveLength(2)
    for (const edge of layout.edges) expect(edge.path).toMatch(/^M [\d.]+ [\d.]+ C /)
  })

  it('puts each edge target in a later layer', () => {
    const layer = new Map(layout.nodes.map((node) => [node.id, node.layer]))
    expect(layer.get('a')).toBe(0)
    expect(layer.get('b')).toBe(1)
    expect(layer.get('c')).toBe(2)
  })

  it('keeps nodes inside the canvas and apart within a layer', () => {
    for (const node of layout.nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0)
      expect(node.x + node.width).toBeLessThanOrEqual(layout.width)
      expect(node.y + node.height).toBeLessThanOrEqual(layout.height)
    }
    const wide = layoutDiagram(
      parseDiagramGraph({
        nodes: [{ id: 'r', label: 'Root' }, ...['x', 'y', 'z'].map((id) => ({ id, label: `Leaf ${id}` }))],
        edges: ['x', 'y', 'z'].map((id) => ({ from: 'r', to: id })),
      })!,
    )
    const leaves = wide.nodes.filter((node) => node.layer === 1).sort((a, b) => a.x - b.x)
    for (let index = 1; index < leaves.length; index += 1) {
      expect(leaves[index]!.x).toBeGreaterThanOrEqual(leaves[index - 1]!.x + leaves[index - 1]!.width)
    }
  })

  it('survives a cycle', () => {
    const cyclic = layoutDiagram(
      parseDiagramGraph({
        nodes: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ],
        edges: [
          { from: 'a', to: 'b' },
          { from: 'b', to: 'a' },
        ],
      })!,
    )
    expect(cyclic.nodes).toHaveLength(2)
    expect(cyclic.edges).toHaveLength(2)
  })

  it('numbers groups in order of first appearance', () => {
    expect(layout.groups).toEqual(['One', 'Two'])
    expect(layout.nodes.find((node) => node.id === 'c')?.groupIndex).toBe(-1)
  })
})

describe('toPublicBlocks', () => {
  it('drops a metric without a source and keeps the rest', () => {
    const [block] = toPublicBlocks([
      {
        blockType: 'metrics',
        items: [
          { value: 3, label: 'Sourced', source: 'https://example.com/source' },
          { value: 9, label: 'Unsourced', source: '' },
          { value: 4, label: 'No source field' },
        ],
      },
    ])
    expect(block).toMatchObject({ type: 'metrics', id: 'exhibit-1' })
    expect(block?.type === 'metrics' && block.items.map((item) => item.label)).toEqual(['Sourced'])
    expect(block?.type === 'metrics' && block.items[0]?.sourceUrl).toBe('https://example.com/source')
  })

  it('drops a metrics block whose every entry lacks a source', () => {
    expect(toPublicBlocks([{ blockType: 'metrics', items: [{ value: 1, label: 'x' }] }])).toEqual([])
  })

  it('drops an invalid diagram and an unsafe exhibit key', () => {
    expect(
      toPublicBlocks([
        { blockType: 'diagram', title: 'Broken', graph: { nodes: [], edges: [] } },
        { blockType: 'interfaceStudy', exhibitKey: '../../secret' },
      ]),
    ).toEqual([])
  })

  it('keeps only http(s) and site-path evidence links', () => {
    const [block] = toPublicBlocks([
      {
        blockType: 'evidence',
        items: [
          { label: 'Script', url: 'javascript:alert(1)', kind: 'document' },
          { label: 'Protocol-relative', url: '//evil.example', kind: 'document' },
          { label: 'Repository', url: 'https://example.com/repo', kind: 'repository' },
          { label: 'Decision', url: '/colophon#adr', kind: 'decision-record' },
        ],
      },
    ])
    expect(block?.type === 'evidence' && block.items.map((item) => item.label)).toEqual(['Repository', 'Decision'])
  })

  it('never passes on a private or unpublished image', () => {
    const blocks = toPublicBlocks([
      { blockType: 'figure', image: { id: 1, alt: 'Private', visibility: 'private' }, caption: 'One' },
      { blockType: 'figure', image: { id: 2, alt: 'Public', visibility: 'public', url: '/api/media/file/x.png', width: 800, height: 600, mimeType: 'image/png' } },
      { blockType: 'figure', heading: 'No picture yet', caption: 'Nothing to see' },
    ])
    // A frame around nothing tells a visitor that something is being kept from them.
    expect(blocks.map((block) => (block.type === 'figure' ? [block.id, block.image.alt] : 'not a figure'))).toEqual([['exhibit-2', 'Public']])
    expect(JSON.stringify(blocks)).toContain('/media/2/original')
    expect(JSON.stringify(blocks)).not.toContain('/api/')
  })

  it('ignores unknown block types and numbers the rest by position', () => {
    const blocks = toPublicBlocks([
      { blockType: 'unknown' },
      { blockType: 'principles', heading: 'Rules', items: [{ statement: 'One' }] },
    ])
    expect(blocks).toEqual([
      { id: 'exhibit-2', heading: 'Rules', look: '', type: 'principles', items: [{ statement: 'One', rationale: null }] },
    ])
  })

  it('sorts timeline entries by date, then drops the dates (ADR-0013)', () => {
    const [block] = toPublicBlocks([
      {
        blockType: 'timeline',
        entries: [
          { date: '2025-01-01T00:00:00.000Z', title: 'Later', precision: 'year' },
          { date: '2024-03-01T00:00:00.000Z', title: 'Earlier' },
        ],
      },
    ])
    expect(block?.type === 'timeline' && block.entries).toEqual([
      { title: 'Earlier', description: null },
      { title: 'Later', description: null },
    ])
    expect(JSON.stringify(block)).not.toMatch(/2024|2025|date|precision/)
  })
})

describe('exhibit registry', () => {
  it('offers a list of installed keys (empty until P2-02 is merged)', () => {
    expect(Array.isArray(installedExhibitKeys())).toBe(true)
  })

  it('returns null for a key it does not have, and for a malformed key', () => {
    expect(resolveExhibit('no-such-exhibit-key')).toBeNull()
    expect(resolveExhibit('../escape')).toBeNull()
    expect(resolveExhibit('')).toBeNull()
  })
})
