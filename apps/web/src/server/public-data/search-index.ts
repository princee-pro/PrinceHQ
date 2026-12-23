import 'server-only'

import { labelFor, PROJECT_NATURES } from '@/content/options'

import type { PublicCredentialGroups } from './credentials'
import { listCredentialsGrouped } from './credentials'
import { getLearning, hasEvidence } from './learning'
import type { PublicProjectCard } from './projects'
import { listProjects } from './projects'
import type { PublicEducation, PublicExperience } from './record'
import { listEducation, listExperience } from './record'
import type { PublicSkill } from './values'
import type { PublicDecisionRecord, PublicNoteCard } from './writing'
import { listDecisionRecords, listNotes } from './writing'

// The search palette's index (S1 section 6), served at /search-index.json.
// Built only from what the public-data list functions return: published,
// public records, each already checked by assertPublic. Each entry carries a
// title, a kind, a URL and a one-line summary, nothing else.

export type SearchIndexEntry = { title: string; kind: string; url: string; summary: string | null }

export type SearchIndexInput = {
  projects: PublicProjectCard[]
  notes: PublicNoteCard[]
  credentials: PublicCredentialGroups
  experience: PublicExperience[]
  education: PublicEducation[]
  decisions: PublicDecisionRecord[]
  skills: PublicSkill[]
}

/** The site's own sections, so the palette can also take a visitor to a page. */
const PAGES: SearchIndexEntry[] = [
  { title: 'Projects', kind: 'Page', url: '/projects', summary: 'The flagships, and the library of data, software and AI projects.' },
  { title: 'Writing', kind: 'Page', url: '/writing', summary: 'Essays and notes.' },
  { title: 'Record', kind: 'Page', url: '/record', summary: 'Experience, education, credentials and projects, with their dates.' },
  { title: 'Education', kind: 'Page', url: '/education', summary: 'Schools, courses, and the map from each course to the work it feeds.' },
  { title: 'Skills', kind: 'Page', url: '/skills', summary: 'Every skill, with what taught it and where it is used.' },
  { title: 'Credentials', kind: 'Page', url: '/archive', summary: 'Credentials, with their issuers and verification links.' },
  { title: 'CV', kind: 'Page', url: '/cv', summary: 'The record as a printable CV.' },
  { title: 'About', kind: 'Page', url: '/about', summary: null },
  { title: 'Contact', kind: 'Page', url: '/correspondence', summary: 'How to get in touch.' },
  { title: 'Colophon', kind: 'Page', url: '/colophon', summary: 'How the site is built.' },
  { title: 'Search everything', kind: 'Page', url: '/ask', summary: 'Full-text search across every published record.' },
]

/** One line: the first sentence-sized piece of a summary, without line breaks. */
export function oneLine(value: string | null | undefined, max = 140): string | null {
  const flat = value?.replace(/\s+/g, ' ').trim()
  if (!flat) return null
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`
}

export function buildSearchIndex(input: SearchIndexInput): SearchIndexEntry[] {
  const { projects, notes, credentials, experience, education, decisions, skills } = input
  const credentialList = [...credentials.programs, ...credentials.programs.flatMap((program) => program.courses), ...credentials.standalone]
  return [
    ...projects.map((project) => ({
      title: project.title,
      kind: project.gallery === 'flagship' ? 'Flagship' : labelFor(PROJECT_NATURES, project.nature) || 'Project',
      url: `/projects/${project.slug}`,
      summary: oneLine(project.question ?? project.summary),
    })),
    ...notes.map((note) => ({ title: note.title, kind: 'Writing', url: `/writing/${note.slug}`, summary: oneLine(note.summary) })),
    ...credentialList.map((credential) => ({
      title: credential.title,
      kind: 'Credential',
      url: credential.exhibit && credential.slug ? `/archive/${credential.slug}` : '/archive',
      summary: oneLine(credential.issuer?.name),
    })),
    ...experience.map((entry) => ({
      title: entry.role,
      kind: 'Experience',
      url: entry.slug ? `/record/${entry.slug}` : '/record#record-work',
      summary: oneLine(entry.organization?.name ?? entry.summary),
    })),
    ...education.map((entry) => ({
      title: entry.title,
      kind: 'Education',
      url: entry.slug ? `/education/${entry.slug}` : '/education',
      summary: oneLine(entry.institution?.name ?? entry.programme),
    })),
    ...education.flatMap((entry) =>
      entry.modules.flatMap((module) =>
        entry.slug && module.slug
          ? [{ title: module.name, kind: 'Subject', url: `/education/${entry.slug}/${module.slug}`, summary: oneLine(module.summary ?? entry.title) }]
          : [],
      ),
    ),
    ...skills.map((skill) => ({ title: skill.name, kind: skill.kind === 'tool' ? 'Tool' : 'Skill', url: `/skills/${skill.slug}`, summary: 'Where I learned it, and where I use it.' })),
    ...decisions.map((record) => ({
      title: `ADR-${String(record.number).padStart(4, '0')}: ${record.title}`,
      kind: 'Decision record',
      url: `/colophon#${record.slug}`,
      summary: oneLine(record.summary),
    })),
    // An empty section is not offered.
    ...PAGES.filter((page) => page.url !== '/writing' || notes.length > 0),
  ]
}

export async function listSearchIndex(): Promise<SearchIndexEntry[]> {
  const [projects, notes, credentials, experience, education, decisions, learning] = await Promise.all([
    listProjects(),
    listNotes(),
    listCredentialsGrouped(),
    listExperience(),
    listEducation(),
    listDecisionRecords(),
    getLearning(),
  ])
  // A skill is offered only when its page has something to show.
  const skills = learning.skills.filter(hasEvidence).map(({ skill }) => skill)
  return buildSearchIndex({ projects, notes, credentials, experience, education, decisions, skills })
}
