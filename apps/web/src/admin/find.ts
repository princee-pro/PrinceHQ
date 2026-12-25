import { type ControlIndex, editUrl, type IndexRecord } from './index-shape'
import { type AdminCollection, WORKSPACES } from './workspaces'

// The search of the Control Room (ADR-0025): places, actions, settings and
// every record, private drafts included. Pure, so tests/unit/find.test.ts can
// hold it to what an owner types.

export type FindGroup = 'Go to' | 'Make' | 'Records' | 'Settings'
export type FindItem = { key: string; group: FindGroup; title: string; detail: string; href: string; icon: string; record?: IndexRecord; words: string }

export const fold = (value: string): string => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const wordsIn = (value: string): string[] => fold(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

const typeName = new Map<AdminCollection, string>(WORKSPACES.flatMap(({ places }) => places.flatMap((place) => (place.collection ? [[place.collection, place.create ?? place.label.toLowerCase().replace(/s$/, '')] as const] : []))))
const iconOf = new Map<string, string>(WORKSPACES.flatMap(({ key, places }) => places.flatMap((place) => [[place.collection ?? place.global ?? place.href, key] as const])))

export function buildItems(index: ControlIndex | null): FindItem[] {
  const places = WORKSPACES.flatMap(({ key, label, title, href, hint, places: inside }): FindItem[] => [
    ...(key === 'overview' ? [] : [{ key: href, group: 'Go to' as const, title, detail: hint, href, icon: key, words: hint }]),
    ...inside.map((place) => ({ key: place.href, group: 'Go to' as const, title: place.label, detail: place.hint, href: place.href, icon: key, words: `${label} ${place.hint}` })),
  ])
  const make = WORKSPACES.flatMap(({ key, places: inside }) =>
    inside.flatMap((place): FindItem[] => (place.create ? [{ key: `new:${place.href}`, group: 'Make', title: `New ${place.create}`, detail: '', href: `${place.href}/create`, icon: key, words: `create add make ${place.label}` }] : [])),
  )
  const records = (index?.records ?? []).map((record): FindItem => {
    const type = typeName.get(record.collection) ?? ''
    return { key: `${record.collection}:${record.id}`, group: 'Records', title: record.title, detail: record.under ? `${type}, ${record.under}` : type, href: editUrl(record), icon: iconOf.get(record.collection) ?? 'work', record, words: `${type} ${record.under ?? ''}` }
  })
  const settings = (index?.settings ?? []).map(({ label, global }): FindItem => {
    const place = WORKSPACES.flatMap(({ places: inside }) => inside).find((option) => option.global === global)
    return { key: `set:${global}:${label}`, group: 'Settings', title: label, detail: place?.label ?? global, href: `/admin/globals/${global}`, icon: iconOf.get(global) ?? 'site', words: place?.label ?? '' }
  })
  return [...places, ...make, ...records, ...settings]
}

/** One change, one letter more or one less, in words long enough to be unmistakable. */
function nearly(asked: string, word: string): boolean {
  if (asked.length < 5 || Math.abs(asked.length - word.length) > 1) return false
  let [i, j, wrong] = [0, 0, 0]
  while (i < asked.length && j < word.length) {
    if (asked[i] === word[j]) [i, j] = [i + 1, j + 1]
    else if (++wrong > 1) return false
    else if (asked.length > word.length) i += 1
    else if (asked.length < word.length) j += 1
    else [i, j] = [i + 1, j + 1]
  }
  return wrong + (asked.length - i) + (word.length - j) <= 1
}

function scoreOf(item: FindItem, asked: string[], phrase: string): number {
  const title = fold(item.title)
  const inTitle = wordsIn(item.title)
  const around = wordsIn(item.words)
  let score = title === phrase ? 60 : title.startsWith(phrase) ? 30 : 0
  for (const word of asked) {
    if (inTitle.includes(word)) score += 14
    else if (inTitle.some((other) => other.startsWith(word))) score += 10
    else if (word.length > 2 && title.includes(word)) score += 6
    else if (around.some((other) => other.startsWith(word))) score += 4
    else if (inTitle.some((other) => nearly(word, other))) score += 3
    else return 0
  }
  // What waits is what he is most likely after.
  return score + (item.record?.state === 'changed' || item.record?.state === 'draft' ? 1 : 0) + (item.group === 'Go to' ? 2 : 0)
}

const MOST: Record<FindGroup, number> = { 'Go to': 5, Make: 4, Records: 12, Settings: 5 }

/** The best matches, in groups; the group with the best match first. */
export function find(items: readonly FindItem[], query: string): { group: FindGroup; items: FindItem[] }[] {
  const asked = wordsIn(query)
  if (asked.length === 0) return []
  const phrase = asked.join(' ')
  const scored = items.map((item) => ({ item, score: scoreOf(item, asked, phrase) })).filter(({ score }) => score > 0)
  const groups = (['Go to', 'Make', 'Records', 'Settings'] as const).map((group) => {
    const own = scored.filter(({ item }) => item.group === group).sort((a, b) => b.score - a.score || (b.item.record?.updatedAt ?? '').localeCompare(a.item.record?.updatedAt ?? ''))
    return { group, best: own[0]?.score ?? 0, items: own.slice(0, MOST[group]).map(({ item }) => item) }
  })
  return groups.filter(({ items: own }) => own.length > 0).sort((a, b) => b.best - a.best).map(({ group, items: own }) => ({ group, items: own }))
}
