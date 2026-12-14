import type { Option } from '@/content/options'

export type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** One query-string value, or null. Repeated keys use the first value. */
export function queryValue(params: Record<string, string | string[] | undefined>, key: string): string | null {
  const value = params[key]
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' && first !== '' ? first : null
}

/** A query-string value only when it is one of the allowed options. */
export function optionValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
  options: Option[],
): string | null {
  const value = queryValue(params, key)
  return value && options.some((option) => option.value === value) ? value : null
}
