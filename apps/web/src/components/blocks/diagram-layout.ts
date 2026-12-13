import type { DiagramGraph } from '@/content/exhibit-rules'

// A small layered layout for the diagram block (P2-01 section 3), computed on
// the server: nodes go into layers by their longest path from a source
// (cycles are broken by ignoring back edges), one barycentre pass orders each
// layer to reduce crossings, and edges are cubic curves between layers.

export type LaidOutNode = {
  id: string
  label: string
  group: string | null
  groupIndex: number
  layer: number
  x: number
  y: number
  width: number
  height: number
}
export type LaidOutEdge = { from: string; to: string; label: string | null; path: string; labelX: number; labelY: number }
export type DiagramLayout = { width: number; height: number; nodes: LaidOutNode[]; edges: LaidOutEdge[]; groups: string[] }

const NODE_HEIGHT = 44
const LAYER_GAP = 72
const NODE_GAP = 28
const PADDING = 24
const CHARACTER_WIDTH = 7.6
const MIN_NODE_WIDTH = 112

function assignLayers(graph: DiagramGraph): Map<string, number> {
  const outgoing = new Map(graph.nodes.map((node) => [node.id, [] as string[]]))
  for (const edge of graph.edges) outgoing.get(edge.from)?.push(edge.to)

  // Depth-first order; an edge to a node still on the stack is a back edge.
  const state = new Map<string, 'visiting' | 'done'>()
  const order: string[] = []
  const back = new Set<string>()
  const visit = (id: string) => {
    state.set(id, 'visiting')
    for (const next of outgoing.get(id) ?? []) {
      const seen = state.get(next)
      if (seen === 'visiting') back.add(`${id}->${next}`)
      else if (seen === undefined) visit(next)
    }
    state.set(id, 'done')
    order.push(id)
  }
  for (const node of graph.nodes) if (!state.has(node.id)) visit(node.id)
  order.reverse()

  const layer = new Map(graph.nodes.map((node) => [node.id, 0]))
  for (const id of order) {
    for (const next of outgoing.get(id) ?? []) {
      if (back.has(`${id}->${next}`) || next === id) continue
      layer.set(next, Math.max(layer.get(next) ?? 0, (layer.get(id) ?? 0) + 1))
    }
  }
  return layer
}

export function layoutDiagram(graph: DiagramGraph): DiagramLayout {
  const layerOf = assignLayers(graph)
  const groups = [...new Set(graph.nodes.flatMap((node) => (node.group ? [node.group] : [])))]
  const layerCount = Math.max(0, ...layerOf.values()) + 1

  const layers: (typeof graph.nodes)[] = Array.from({ length: layerCount }, () => [])
  for (const node of graph.nodes) layers[layerOf.get(node.id) ?? 0]?.push(node)

  const widthOf = (label: string) => Math.max(MIN_NODE_WIDTH, Math.round(label.length * CHARACTER_WIDTH + 32))

  // Barycentre ordering, one pass downwards: a node sits under the average
  // position of its predecessors in earlier layers.
  const position = new Map<string, number>()
  layers.forEach((nodes, index) => {
    if (index > 0) {
      const score = (id: string) => {
        const preds = graph.edges.filter((edge) => edge.to === id && position.has(edge.from))
        return preds.length === 0
          ? Number.POSITIVE_INFINITY
          : preds.reduce((sum, edge) => sum + (position.get(edge.from) ?? 0), 0) / preds.length
      }
      nodes.sort((a, b) => score(a.id) - score(b.id))
    }
    nodes.forEach((node, order) => position.set(node.id, order))
  })

  const rowWidths = layers.map(
    (nodes) => nodes.reduce((sum, node) => sum + widthOf(node.label), 0) + NODE_GAP * Math.max(0, nodes.length - 1),
  )
  const width = Math.max(...rowWidths, MIN_NODE_WIDTH) + PADDING * 2
  const height = layerCount * NODE_HEIGHT + (layerCount - 1) * LAYER_GAP + PADDING * 2

  const nodes: LaidOutNode[] = []
  layers.forEach((row, layer) => {
    let x = (width - (rowWidths[layer] ?? 0)) / 2
    for (const node of row) {
      const nodeWidth = widthOf(node.label)
      nodes.push({
        id: node.id,
        label: node.label,
        group: node.group,
        groupIndex: node.group ? groups.indexOf(node.group) : -1,
        layer,
        x,
        y: PADDING + layer * (NODE_HEIGHT + LAYER_GAP),
        width: nodeWidth,
        height: NODE_HEIGHT,
      })
      x += nodeWidth + NODE_GAP
    }
  })

  const byId = new Map(nodes.map((node) => [node.id, node]))
  const edges: LaidOutEdge[] = graph.edges.flatMap((edge) => {
    const from = byId.get(edge.from)
    const to = byId.get(edge.to)
    if (!from || !to) return []
    const downward = to.layer > from.layer
    const x1 = from.x + from.width / 2
    const y1 = downward ? from.y + from.height : from.y
    const x2 = to.x + to.width / 2
    const y2 = downward ? to.y : to.y + to.height
    // Upward or sideways edges bow out to the right so they do not hide under nodes.
    const bow = downward ? 0 : Math.max(from.width, to.width) / 2 + NODE_GAP
    const c1 = { x: x1 + bow, y: y1 + (downward ? LAYER_GAP / 2 : -LAYER_GAP / 2) }
    const c2 = { x: x2 + bow, y: y2 + (downward ? -LAYER_GAP / 2 : LAYER_GAP / 2) }
    const round = (value: number) => Math.round(value * 10) / 10
    return [
      {
        from: edge.from,
        to: edge.to,
        label: edge.label,
        path: `M ${round(x1)} ${round(y1)} C ${round(c1.x)} ${round(c1.y)}, ${round(c2.x)} ${round(c2.y)}, ${round(x2)} ${round(y2)}`,
        labelX: round((x1 + 3 * c1.x + 3 * c2.x + x2) / 8),
        labelY: round((y1 + 3 * c1.y + 3 * c2.y + y2) / 8),
      },
    ]
  })

  return { width: Math.round(width), height: Math.round(height), nodes, edges, groups }
}
