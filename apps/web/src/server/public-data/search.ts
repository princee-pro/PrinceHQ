import 'server-only'

import { labelFor, PROJECT_CATEGORIES, PROJECT_NATURES } from '@/content/options'
import { makeExcerpt, matchScore, queryTerms, richTextToPlain } from '@/content/text-search'

import type { PublicBlock } from './blocks'
import { listCredentialsGrouped } from './credentials'
import { listProjectsInFull } from './projects'
import { listEducation, listExperience } from './record'
import { listDecisionRecords, listNotesInFull } from './writing'

// "Ask the record" (P2-01 section 1): a plain search across published and
// public records. It searches only what the public-data module already
// returns, so it can never find a private field. No AI model yet.

export type SearchResult = { kind: string; title: string; href: string; excerpt: string }

type Candidate = { kind: string; title: string; href: string; summary: string | null; body: string }

const MAX_RESULTS = 30

const names = (skills: { name: string }[]): string => skills.map((skill) => skill.name).join(' ')

function blocksText(blocks: PublicBlock[]): string {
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
        default:
          return heading
      }
    })
    .join(' ')
}

export async function searchPublicRecords(query: string): Promise<SearchResult[]> {
  const terms = queryTerms(query)
  if (terms.length === 0) return []

  const [projects, notes, credentials, experience, education, decisions] = await Promise.all([
    listProjectsInFull(),
    listNotesInFull(),
    listCredentialsGrouped(),
    listExperience(),
    listEducation(),
    listDecisionRecords(),
  ])

  const candidates: Candidate[] = [
    ...projects.map((project) => ({
      kind: project.gallery === 'flagship' ? 'Flagship' : labelFor(PROJECT_NATURES, project.nature) || 'Project',
      title: project.title,
      href: `/projects/${project.slug}`,
      summary: project.summary,
      body: `${project.question ?? ''} ${labelFor(PROJECT_CATEGORIES, project.category)} ${richTextToPlain(project.body)} ${blocksText(project.blocks)} ${names([...project.skills, ...project.stack])}`,
    })),
    ...notes.map((note) => ({
      kind: 'Writing',
      title: note.title,
      href: `/writing/${note.slug}`,
      summary: note.summary,
      body: `${richTextToPlain(note.body)} ${blocksText(note.blocks)} ${note.tags.join(' ')}`,
    })),
    ...[...credentials.programs, ...credentials.programs.flatMap((program) => program.courses), ...credentials.standalone].map(
      (credential) => ({
        kind: 'Credential',
        title: credential.title,
        href: credential.exhibit && credential.slug ? `/archive/${credential.slug}` : '/archive',
        summary: credential.issuer?.name ?? null,
        body: [credential.narrative, ...credential.syllabus, names(credential.skills)].filter(Boolean).join(' '),
      }),
    ),
    ...experience.map((entry) => ({
      kind: 'Record',
      title: entry.role,
      href: entry.slug ? `/record/${entry.slug}` : '/record',
      summary: entry.summary,
      body: `${entry.titles.join(' ')} ${entry.methods.join(' ')} ${names(entry.stack)} ${blocksText(entry.blocks)}`,
    })),
    ...education.map((entry) => ({
      kind: 'Record',
      title: entry.title,
      href: entry.slug ? `/education/${entry.slug}` : '/education',
      summary: entry.programme,
      body: `${entry.faculty ?? ''} ${entry.overview ?? ''} ${entry.modules.map((module) => [module.name, module.summary, ...module.topics].join(' ')).join(' ')}`,
    })),
    ...decisions.map((record) => ({
      kind: 'Decision record',
      title: `ADR-${String(record.number).padStart(4, '0')}: ${record.title}`,
      href: `/colophon#${record.slug}`,
      summary: record.summary,
      body: richTextToPlain(record.body),
    })),
  ]

  return candidates
    .map((candidate) => {
      const haystack = `${candidate.title} ${candidate.summary ?? ''} ${candidate.body}`
      return { candidate, score: matchScore(haystack, terms), haystack }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title))
    .slice(0, MAX_RESULTS)
    .map(({ candidate }) => ({
      kind: candidate.kind,
      title: candidate.title,
      href: candidate.href,
      excerpt: makeExcerpt(`${candidate.summary ?? ''} ${candidate.body}`.trim() || candidate.title, terms),
    }))
}
