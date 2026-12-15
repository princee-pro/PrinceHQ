// Rules for exhibit content (P2-01 section 3), shared by the admin
// (validation), the import command (rejection) and the public-data module
// (sanitising). Plain functions: no Payload or Next.js imports.

export type DiagramNode = { id: string; label: string; group: string | null }
export type DiagramEdge = { from: string; to: string; label: string | null }
export type DiagramGraph = { nodes: DiagramNode[]; edges: DiagramEdge[] }

const MAX_NODES = 60
const MAX_EDGES = 120
const MAX_TEXT = 80

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const shortText = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' && value.length <= MAX_TEXT ? value.trim() : null

/** Every problem with a diagram graph; an empty list means it is valid. */
export function diagramGraphErrors(value: unknown): string[] {
  if (!isRecord(value)) return ['the graph must be an object with "nodes" and "edges"']
  const { nodes, edges } = value
  if (!Array.isArray(nodes) || nodes.length === 0) return ['"nodes" must be a non-empty list']
  if (!Array.isArray(edges)) return ['"edges" must be a list']
  if (nodes.length > MAX_NODES) return [`at most ${MAX_NODES} nodes`]
  if (edges.length > MAX_EDGES) return [`at most ${MAX_EDGES} edges`]

  const errors: string[] = []
  const ids = new Set<string>()
  nodes.forEach((node, index) => {
    if (!isRecord(node) || !shortText(node.id) || !shortText(node.label)) {
      errors.push(`node ${index + 1} needs an "id" and a "label" (text, at most ${MAX_TEXT} characters)`)
      return
    }
    if (node.group !== undefined && node.group !== null && !shortText(node.group)) {
      errors.push(`node ${index + 1}: "group" must be short text`)
    }
    const id = String(node.id).trim()
    if (ids.has(id)) errors.push(`node ${index + 1}: duplicate "id"`)
    ids.add(id)
  })
  edges.forEach((edge, index) => {
    if (!isRecord(edge) || !shortText(edge.from) || !shortText(edge.to)) {
      errors.push(`edge ${index + 1} needs "from" and "to"`)
      return
    }
    for (const field of ['from', 'to'] as const) {
      if (!ids.has(String(edge[field]).trim())) errors.push(`edge ${index + 1}: "${field}" refers to an unknown node`)
    }
    if (edge.label !== undefined && edge.label !== null && !shortText(edge.label)) {
      errors.push(`edge ${index + 1}: "label" must be short text`)
    }
  })
  return errors
}

/** The graph in its normalised form, or null when it is not valid. */
export function parseDiagramGraph(value: unknown): DiagramGraph | null {
  if (diagramGraphErrors(value).length > 0 || !isRecord(value)) return null
  const nodes = (value.nodes as Record<string, unknown>[]).map((node) => ({
    id: String(node.id).trim(),
    label: String(node.label).trim(),
    group: shortText(node.group),
  }))
  const edges = (value.edges as Record<string, unknown>[]).map((edge) => ({
    from: String(edge.from).trim(),
    to: String(edge.to).trim(),
    label: shortText(edge.label),
  }))
  return { nodes, edges }
}

/** A metric's source: a URL or a document reference. Blank is never a source. */
export function hasSource(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

/** Positions (1-based) of metric entries that have no source. */
export function metricsWithoutSource(items: unknown): number[] {
  if (!Array.isArray(items)) return []
  return items.flatMap((item, index) => (isRecord(item) && hasSource(item.source) ? [] : [index + 1]))
}
