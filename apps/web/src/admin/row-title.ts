import { EXHIBIT_CARDS } from '@/content/exhibit-cards'
import type { ExhibitName } from '@/content/exhibit-names'

/** What a row is about: the first of these it has, else its first short text. */
const FIRST = ['heading', 'title', 'name', 'label', 'word', 'question', 'line', 'text', 'rule', 'member', 'network', 'topic', 'part', 'limit', 'method', 'step', 'change', 'said', 'language', 'interest', 'role', 'value', 'caption', 'section', 'page'] as const
const NEVER = new Set(['id', 'blockType', 'blockName'])
const LONGEST = 90

export function rowTitle(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return null
  const row = data as Record<string, unknown>
  const exhibit = typeof row.exhibitKey === 'string' ? EXHIBIT_CARDS[row.exhibitKey as ExhibitName]?.title : undefined
  const texts = [exhibit, ...FIRST.map((name) => row[name]), ...Object.entries(row).filter(([name]) => !NEVER.has(name)).map(([, value]) => value)]
  const found = texts.find((value): value is string => typeof value === 'string' && value.trim() !== '')
  if (!found) return null
  const line = found.trim().replace(/\s+/g, ' ')
  return line.length <= LONGEST ? line : `${line.slice(0, LONGEST - 1).trimEnd()}…`
}
