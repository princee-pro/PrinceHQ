// The parts a page can be made of, by the name he knows them under. Shared by
// the form, the picker and the templates (ADR-0040).

export const PARTS = {
  narrative: { name: 'Text', group: 'Words' },
  principles: { name: 'Principles', group: 'Words' },
  questions: { name: 'Ask me about this', group: 'Words' },
  turns: { name: 'Where I changed my mind', group: 'Words' },
  diagram: { name: 'Diagram', group: 'Showing how it works' },
  pipeline: { name: 'Steps', group: 'Showing how it works' },
  layers: { name: 'Layers', group: 'Showing how it works' },
  decisions: { name: 'Decisions', group: 'Showing how it works' },
  history: { name: 'How it changed', group: 'Showing how it works' },
  timeline: { name: 'Timeline', group: 'Showing how it works' },
  interfaceStudy: { name: 'Something to try', group: 'Showing how it works' },
  specimen: { name: 'Data sheet', group: 'Facts' },
  metrics: { name: 'Numbers', group: 'Facts' },
  evidence: { name: 'Proof', group: 'Facts' },
  table: { name: 'Table', group: 'Facts' },
  standings: { name: 'Where it stands', group: 'Facts' },
  figure: { name: 'Picture', group: 'Pictures and files' },
  material: { name: 'Download', group: 'Pictures and files' },
} as const satisfies Record<string, { name: string; group: string }>
export type PartKind = keyof typeof PARTS

export const isPart = (value: unknown): value is PartKind => typeof value === 'string' && Object.hasOwn(PARTS, value)
export const partName = (kind: unknown): string => (isPart(kind) ? PARTS[kind].name : 'Part')
export const PART_GROUPS = [...new Set(Object.values(PARTS).map(({ group }) => group))]

export type Part = { blockType: PartKind } & Record<string, unknown>

/**
 * The words of a template are questions to him, in brackets nobody types by
 * accident. A record that still has them cannot be published
 * (src/hooks/guide-words.ts).
 */
export const GUIDE = /⟦[^⟧]*⟧?/g
export const guideWords = (text: string): string[] => text.match(GUIDE) ?? []

/** Parts as a template keeps them: what this module knows, without the ids of the page they come from. */
export function readParts(value: unknown): Part[] {
  const bare = (item: unknown): unknown => {
    if (Array.isArray(item)) return item.map(bare)
    if (typeof item !== 'object' || item === null) return item
    // The state of a rich text has its own versions and no ids of ours.
    if ('root' in item) return item
    return Object.fromEntries(Object.entries(item).filter(([key, one]) => key !== 'id' && one !== undefined).map(([key, one]) => [key, bare(one)]))
  }
  return Array.isArray(value) ? value.filter((part): part is Part => typeof part === 'object' && part !== null && isPart((part as Part).blockType)).map((part) => bare(part) as Part) : []
}
