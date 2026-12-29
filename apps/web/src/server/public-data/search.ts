import 'server-only'

import type { SearchGroup } from '@/content/search-groups'
import { makeExcerpt, richTextToPlain } from '@/content/text-search'
import { type Word, wordsIn } from '@/content/words'

import { rank, suggest, wordsOf } from '../../../public/enhance/search.js'
import type { PublicBlock } from './blocks'
import { listCredentialsGrouped } from './credentials'
import { listProjectsInFull } from './projects'
import { listPublicationsInFull } from './publications'
import { listEducation, listExperience } from './record'
import { remembered } from './remembered'
import { listOwnPagesInFull } from './own-pages'
import { listRoomsInFull } from './rooms'
import { getSearchWords, listSearchIndex, type SearchIndexEntry } from './search-index'
import { listDecisionRecords, listNotesInFull } from './writing'

// The search page (P2-01 section 1, ADR-0020): the palette's own index and
// ranking (public/enhance/search.js), with the full text of every page added
// to it. It searches only what the public-data module already returns, so it
// can never find a private field. No AI model, no outside service.

export type SearchResult = SearchIndexEntry & { excerpt: string }
export type SearchAnswer = {
  results: SearchResult[]
  /** How many results each group has, before the group filter. */
  counts: Partial<Record<SearchGroup, number>>
  /** True when no page has every word, and these have some of them. */
  partial: boolean
  /** The words to mark in the results. */
  words: string[]
  /** When nothing was found: the closest titles. */
  close: SearchIndexEntry[]
}

const MAX_RESULTS = 60

export function blocksText(blocks: PublicBlock[]): string {
  return blocks
    .map((block) => {
      const heading = block.heading ?? ''
      switch (block.type) {
        case 'narrative':
          return [heading, richTextToPlain(block.body), block.pullQuote ?? ''].join(' ')
        case 'pipeline':
          return [heading, ...block.stages.map((stage) => `${stage.name} ${stage.description ?? ''}`)].join(' ')
        case 'principles':
          return [heading, ...block.items.map((item) => `${item.statement} ${item.rationale ?? ''}`)].join(' ')
        case 'timeline':
          return [heading, ...block.entries.map((entry) => `${entry.title} ${entry.description ?? ''}`)].join(' ')
        case 'diagram':
          return [heading, block.title, block.description ?? ''].join(' ')
        case 'layers':
          return [heading, ...block.items.map((item) => [item.name, item.plain, item.technical, item.refuses].filter(Boolean).join(' '))].join(' ')
        case 'decisions':
          return [heading, ...block.items.map((item) => [item.question, `${item.choice}.`, item.why, item.price, ...item.others].filter(Boolean).join(' '))].join(' ')
        case 'table':
          return [heading, ...block.table.rows.map((row) => `${row.join('. ')}.`), block.note ?? ''].join(' ')
        case 'material':
          return [heading, block.material.title, block.material.summary ?? '', ...block.material.contents.map((item) => `${item.part}. ${item.says ?? ''}`), ...block.material.limits].join(' ')
        case 'turns':
          return [heading, ...block.items.map((item) => `${item.before} ${item.happened} ${item.after}`)].join(' ')
        case 'history':
          return [heading, ...block.steps.map((step) => `${step.name}. ${step.was} ${step.changed ?? ''}`), ...block.parts.map((part) => part.name)].join(' ')
        case 'questions':
          return [heading, ...block.items.map((item) => `${item.question} ${item.answer}`)].join(' ')
        case 'standings':
          return [heading, ...block.items.map((item) => `${item.part}. ${item.note ?? ''}`)].join(' ')
        case 'prose':
          return [heading, richTextToPlain(block.body)].join(' ')
        case 'equation':
          return [heading, block.words].join(' ')
        case 'chart':
          return [heading, block.chart.title, block.chart.caption ?? ''].join(' ')
        case 'callout':
          return [heading, block.title ?? '', block.text].join(' ')
        default:
          return heading
      }
    })
    .join(' ')
}

/** The words of each page, by its address. */
const pageTexts = (): Promise<Map<string, string>> => remembered('page-texts', readPageTexts)

async function readPageTexts(): Promise<Map<string, string>> {
  const [projects, rooms, own, notes, publications, credentials, experience, education, decisions] = await Promise.all([
    listProjectsInFull(),
    listRoomsInFull(),
    listOwnPagesInFull(),
    listNotesInFull(),
    listPublicationsInFull(),
    listCredentialsGrouped(),
    listExperience(),
    listEducation(),
    listDecisionRecords(),
  ])
  const all = [...credentials.programs, ...credentials.programs.flatMap((program) => program.courses), ...credentials.standalone]
  return new Map([
    ...projects.map((project): [string, string] => [`/projects/${project.slug}`, [project.summary, project.question, richTextToPlain(project.body), blocksText(project.blocks)].filter(Boolean).join(' ')]),
    ...rooms.map((room): [string, string] => [`/projects/${room.project}/${room.slug}`, blocksText(room.blocks)]),
    ...own.map((page): [string, string] => [page.href, blocksText(page.blocks)]),
    ...publications.map((item): [string, string] => [`/research/${item.slug}`, [item.abstract, item.question, item.finding, blocksText(item.blocks), item.dataSource, ...item.limitations].filter(Boolean).join(' ')]),
    ...notes.map((note): [string, string] => [`/writing/${note.slug}`, `${richTextToPlain(note.body)} ${blocksText(note.blocks)}`]),
    ...all.flatMap((credential): [string, string][] => (credential.slug ? [[`/credentials/${credential.slug}`, [credential.narrative, credential.syllabus.join('. ')].filter(Boolean).join(' ')]] : [])),
    ...experience.flatMap((entry): [string, string][] => (entry.slug ? [[`/experience/${entry.slug}`, [entry.summary, ...entry.methods, blocksText(entry.blocks)].filter(Boolean).join(' ')]] : [])),
    ...education.flatMap((entry): [string, string][] =>
      entry.slug
        ? [
            [`/education/${entry.slug}`, [entry.overview, entry.faculty].filter(Boolean).join(' ')],
            ...entry.modules.flatMap((module): [string, string][] => (module.slug ? [[`/education/${entry.slug}/${module.slug}`, [module.summary, module.topics.join('. ')].filter(Boolean).join(' ')]] : [])),
          ]
        : [],
    ),
    ...decisions.map((record): [string, string] => [`/colophon#${record.slug}`, `${record.summary ?? ''} ${richTextToPlain(record.body)}`]),
  ])
}

const PAGES_PER_WORD = 4

/** For each word of the glossary, the project pages that use it. */
export async function wordsWithPages(words: readonly Word[]): Promise<Map<string, { title: string; href: string }[]>> {
  const [index, texts] = await Promise.all([listSearchIndex(), pageTexts()])
  const pages = index.filter((entry) => entry.url.startsWith('/projects/')).map((entry) => ({ title: entry.url.split('/').length > 3 && entry.note ? `${entry.note}: ${entry.title}` : entry.title, href: entry.url, found: new Set(wordsIn(texts.get(entry.url) ?? '', words)) }))
  return new Map(words.map((word) => [word.slug, pages.filter(({ found }) => found.has(word)).slice(0, PAGES_PER_WORD).map(({ title, href }) => ({ title, href }))]))
}

/** The index with the words of every page, kept as it is so that its words are prepared once. */
const searchable = () =>
  remembered('searchable', async () => {
    const [index, texts] = await Promise.all([listSearchIndex(), pageTexts()])
    return index.map((entry) => ({ ...entry, body: entry.group === 'actions' ? null : (texts.get(entry.url) ?? null) }))
  })

export async function searchPublicRecords(query: string, group: SearchGroup | null = null): Promise<SearchAnswer> {
  const words = wordsOf(query)
  if (words.length === 0) return { results: [], counts: {}, partial: false, words, close: [] }
  const [entries, { meanings }] = await Promise.all([searchable(), getSearchWords()])
  const { hits, partial } = rank(entries, query, meanings)
  const found = hits.map(({ entry }) => entry as (typeof entries)[number])
  const counts: SearchAnswer['counts'] = {}
  for (const entry of found) counts[entry.group] = (counts[entry.group] ?? 0) + 1
  return {
    results: found
      .filter((entry) => !group || entry.group === group)
      .slice(0, MAX_RESULTS)
      .map(({ body, ...entry }) => {
        const source = [entry.summary, body].filter(Boolean).join(' ')
        return { ...entry, excerpt: source ? makeExcerpt(source, words) : '' }
      }),
    counts,
    partial,
    words,
    close: found.length === 0 ? (suggest(entries, query) as SearchIndexEntry[]) : [],
  }
}
