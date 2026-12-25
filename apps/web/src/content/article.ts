import { slugify } from './format'
import { richTextToPlain } from './text-search'

// What a page needs to know about a long text before it shows it: how long it
// takes, its headings with an address each, and its shape. Pure functions over
// already-public rich text.

type Node = { type?: string; tag?: string; children?: Node[] }
type Text = { root?: unknown } | null | undefined

const nodesOf = (body: Text): Node[] => ((body?.root as Node | undefined)?.children ?? []) as Node[]
const words = (text: string): number => text.split(/\s+/).filter(Boolean).length

const address = (text: string): string => slugify(text).slice(0, 60).replace(/-+$/, '') || 'part'

/** The address of every heading, by its node. Two headings with the same words get two addresses. */
export function headingIds(body: Text): Map<unknown, { id: string; label: string; tag: string }> {
  const taken = new Map<string, number>()
  const ids = new Map<unknown, { id: string; label: string; tag: string }>()
  for (const node of nodesOf(body)) {
    if (node.type !== 'heading') continue
    const label = richTextToPlain(node)
    if (!label) continue
    const base = address(label)
    const again = taken.get(base) ?? 0
    taken.set(base, again + 1)
    ids.set(node, { id: again === 0 ? base : `${base}-${again + 1}`, label, tag: node.tag ?? 'h2' })
  }
  return ids
}

/** The number of words of each paragraph, list or quotation, in order; a heading is 0. */
export const shapeOf = (body: Text): number[] =>
  nodesOf(body).flatMap((node) => {
    if (node.type === 'heading') return [0]
    const length = words(richTextToPlain(node))
    return length > 0 ? [length] : []
  })

/** Minutes to read, at 220 words a minute; never less than one. */
export const minutesToRead = (...texts: string[]): number => Math.max(1, Math.round(texts.reduce((sum, text) => sum + words(text), 0) / 220))
