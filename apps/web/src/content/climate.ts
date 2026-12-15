// Strata II (P2-04): the climates a gallery hangs in, and the catalogue
// numbers of the flagship vaults. Plain data and functions: no Payload or
// Next.js imports, so the admin, the public pages and the tests share them.

export type Climate = 'museum' | 'axiis' | 'fxil' | 'princehq'

const CLIMATE_VALUES: readonly Climate[] = ['museum', 'axiis', 'fxil', 'princehq']

/** A stored climate, or the museum's own light when the value is missing or unknown. */
export function climateOf(value: unknown): Climate {
  return CLIMATE_VALUES.includes(value as Climate) ? (value as Climate) : 'museum'
}

/** The vault's catalogue number: the specimen block's ID, or PHQ-F01, PHQ-F02… by the owner's order. */
export function catalogueNumber(specimenId: string | null | undefined, position: number): string {
  const id = specimenId?.trim()
  return id ? id : `PHQ-F${String(position).padStart(2, '0')}`
}

/** Statuses drawn with a filled dot (work moving or in use); the rest get a hollow one. */
const LIVE_STATUSES = new Set(['prototype', 'alpha', 'in-use', 'completed'])

export function statusMark(status: string | null | undefined): '●' | '○' {
  return status && LIVE_STATUSES.has(status) ? '●' : '○'
}

const ROMAN: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

/** 1 -> "I", 4 -> "IV": plaque numerals. */
export function roman(value: number): string {
  let rest = Math.max(0, Math.floor(value))
  let out = ''
  for (const [amount, numeral] of ROMAN) {
    while (rest >= amount) {
      out += numeral
      rest -= amount
    }
  }
  return out
}

/** "AI Systems & Software Engineer | Agentic AI | Python" -> the placard's title row and its numbered lines. */
export function placard(positioningLine: string | null | undefined): { title: string; lines: string[] } | null {
  const parts = (positioningLine ?? '')
    .split(' | ')
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length === 0) return null
  return { title: parts[0], lines: parts.slice(1) }
}
