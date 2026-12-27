import { plain, said, waysToSay } from '@/content/ways-to-say'

import { type Doc, type Entry, refId } from './content'
import { wordsOf } from './texts'

// Help that needs no model (ADR-0029, step 1). Pure functions: the words of a
// record compared with what is already there. Every suggestion carries the
// word it rests on, nothing is linked until the owner says so, and what he
// adds is an ordinary unsaved change in his form.

export type SkillHint = { id: number; name: string; because: string }
export type Twin = { title: string; href: string; because: string }

/** Where a new skill goes: the field of each kind of record that holds them. */
export const SKILL_FIELD: Partial<Record<string, string>> = { projects: 'skills', credentials: 'skills', experience: 'stack' }

/** Skills whose name the record's own words contain, and which it is not linked to. The most telling first. */
export function skillHints(record: Doc, skills: readonly Pick<Entry, 'id' | 'title' | 'latest'>[], extra: readonly Doc[] = [], limit = 8): SkillHint[] {
  const linked = new Set(['skills', 'stack'].flatMap((field) => (Array.isArray(record[field]) ? (record[field] as unknown[]).map(refId) : [])))
  const title = plain(typeof record.title === 'string' ? record.title : typeof record.position === 'string' ? record.position : '')
  const text = plain([record, ...extra].map((doc) => wordsOf(doc)).join(' '))
  return skills
    .filter((skill) => !linked.has(skill.id))
    .flatMap((skill) => {
      const because = waysToSay(skill.title, skill.latest.searchTerms).find((term) => said(text, term))
      return because ? [{ id: skill.id, name: skill.title, because, first: said(title, because) }] : []
    })
    .sort((a, b) => Number(b.first) - Number(a.first) || b.because.length - a.because.length)
    .slice(0, limit)
    .map(({ id, name, because }) => ({ id, name, because }))
}

const SMALL = new Set(['the', 'and', 'for', 'with', 'from', 'using', 'your', 'into', 'about', 'introduction', 'part'])
const tokens = (title: string): Set<string> => new Set(plain(title).split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 2 && !SMALL.has(word)))
const links = (doc: Doc): Map<string, string> => {
  const found = new Map<string, string>()
  const add = (value: unknown) => {
    if (typeof value === 'string' && /^https?:\/\//i.test(value)) found.set(value.replace(/^https?:\/\/(www\.)?/i, '').replace(/[/#?]+$/, '').toLowerCase(), value)
  }
  add(doc.verificationUrl)
  add(doc.website)
  return found
}

/** Records of the same kind that may be this one a second time: the same proof, or nearly the same name. */
export function twins(entry: Pick<Entry, 'id' | 'collection' | 'title' | 'latest'>, all: readonly Entry[], limit = 3): Twin[] {
  const [own, proofs, inside] = [tokens(entry.title), links(entry.latest), refId(entry.latest.project)]
  return all
    .filter((other) => other.collection === entry.collection && other.id !== entry.id && refId(other.latest.project) === inside)
    .flatMap((other): (Twin & { weight: number })[] => {
      const twin = { title: other.title, href: `/admin/collections/${other.collection}/${other.id}` }
      if ([...links(other.latest).keys()].some((link) => proofs.has(link))) return [{ ...twin, because: 'the same link', weight: 2 }]
      const theirs = tokens(other.title)
      const both = [...own].filter((word) => theirs.has(word)).length
      const alike = both / Math.max(1, new Set([...own, ...theirs]).size)
      return own.size > 0 && alike >= 0.8 ? [{ ...twin, because: 'nearly the same name', weight: alike }] : []
    })
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
    .map(({ title, href, because }) => ({ title, href, because }))
}

/** Every pair of records of one kind that may be the same one twice, each pair once. For the checks over the whole site. */
export function pairsAlike(entries: readonly Entry[]): { one: Entry; other: Entry; because: string }[] {
  const kinds = new Map<string, { entry: Entry; words: Set<string>; proofs: Set<string> }[]>()
  for (const entry of entries) {
    const kind = `${entry.collection}:${refId(entry.latest.project) ?? ''}`
    kinds.set(kind, [...(kinds.get(kind) ?? []), { entry, words: tokens(entry.title), proofs: new Set(links(entry.latest).keys()) }])
  }
  return [...kinds.values()].flatMap((own) =>
    own.flatMap((a, index) =>
      own.slice(index + 1).flatMap((b) => {
        if ([...a.proofs].some((proof) => b.proofs.has(proof))) return [{ one: a.entry, other: b.entry, because: 'the same link' }]
        const [small, large] = a.words.size < b.words.size ? [a.words, b.words] : [b.words, a.words]
        // Too different in length to be alike: most pairs end here.
        if (small.size === 0 || small.size / large.size < 0.8) return []
        const both = [...small].filter((word) => large.has(word)).length
        return both / (small.size + large.size - both) >= 0.8 ? [{ one: a.entry, other: b.entry, because: 'nearly the same name' }] : []
      }),
    ),
  )
}
