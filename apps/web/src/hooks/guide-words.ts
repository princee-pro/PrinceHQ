import { APIError, type CollectionBeforeChangeHook, type GlobalBeforeChangeHook } from 'payload'

import { guideWords } from '@/content/parts'

// The words of a template are questions to the owner (ADR-0040). They may
// stay in a draft for as long as he likes, and never reach the site.

/** Every guide word left in a record, wherever it stands. */
export function leftIn(value: unknown): string[] {
  if (typeof value === 'string') return guideWords(value)
  if (Array.isArray(value)) return value.flatMap(leftIn)
  if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(leftIn)
  return []
}

function refuse(record: Record<string, unknown>): void {
  if (record._status !== 'published') return
  const left = leftIn(record)
  if (left.length === 0) return
  throw new APIError(`${left.length === 1 ? 'One place still holds' : `${left.length} places still hold`} the words of the template, for example ${left[0]}. Write your own words there, or take the part away. It stays a draft until then.`, 400, null, true)
}

export const noGuideWords: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  refuse({ ...originalDoc, ...data })
  return data
}
export const noGlobalGuideWords: GlobalBeforeChangeHook = ({ data, originalDoc }) => {
  refuse({ ...originalDoc, ...data })
  return data
}
