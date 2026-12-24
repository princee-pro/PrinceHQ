import 'server-only'

import { formatPeriod, type Period } from '@/content/format'
import { NAV_ENTRIES, type NavEntry } from '@/content/navigation'
import { labelFor, PROJECT_CATEGORIES, PROJECT_NATURES } from '@/content/options'
import { stateOf } from '@/content/projects'
import { COMMON_MEANINGS, SEARCH_GROUPS, type SearchGroup } from '@/content/search-groups'
import { oneLine } from '@/content/text-search'

import type { PublicCredentialGroups } from './credentials'
import { listCredentialsGrouped } from './credentials'
import { getContactPublic, getNavigation, type PublicContact } from './globals'
import { getLearning, hasEvidence, type SkillEvidence } from './learning'
import { getMenu } from './menu'
import type { PublicHomeProject } from './projects'
import { listHomeProjects } from './projects'
import type { PublicEducation, PublicExperience } from './record'
import { listEducation, listExperience } from './record'
import { listRoomsInFull, type PublicRoom } from './rooms'
import type { PublicDecisionRecord, PublicNoteCard } from './writing'
import { listDecisionRecords, listNotes } from './writing'

// The index of the search (S1 section 6, ADR-0020), served at
// /search-index.json and used by /search. Built only from what the
// public-data list functions return: published, public records, each already
// checked by assertPublic. A record is in it because it is published, and
// leaves it when it is not: nobody maintains a list.

export type SearchIndexEntry = {
  title: string
  group: SearchGroup
  url: string
  /** Its kind or dates, shown at the end of the line. */
  note: string | null
  summary: string | null
  /** Other words that find it: skills, topics, and the owner's search words. */
  terms: string | null
  figure: string | null
  /** What it is connected to, for the preview. */
  near: { title: string; url: string }[]
}

type SearchProject = Omit<PublicHomeProject, 'role' | 'tagline' | 'headline' | 'organizations' | 'links' | 'exhibits'>

export type SearchIndexInput = {
  projects: SearchProject[]
  rooms: PublicRoom[]
  notes: PublicNoteCard[]
  credentials: PublicCredentialGroups
  experience: PublicExperience[]
  education: PublicEducation[]
  decisions: PublicDecisionRecord[]
  skills: SkillEvidence[]
  pages: readonly NavEntry[]
  contact: Pick<PublicContact, 'channels' | 'bookingUrl' | 'bookingLabel'>
}

const NEAR_LIMIT = 6
const joined = (...values: (string | null | undefined | string[])[]): string | null => values.flat().filter(Boolean).join(', ') || null
const skillRefs = (skills: { name: string; slug: string }[]) => skills.slice(0, NEAR_LIMIT).map((skill) => ({ title: skill.name, url: `/skills/${skill.slug}` }))
const names = (skills: { name: string }[]) => skills.map((skill) => skill.name)
const when = (period: Period | null): string | null => (period ? formatPeriod(period) : null)

function entry(fields: Partial<SearchIndexEntry> & Pick<SearchIndexEntry, 'title' | 'group' | 'url'>): SearchIndexEntry {
  return { note: null, summary: null, terms: null, figure: null, near: [], ...fields }
}

/** What a visitor can do from the search, for the channels the owner has opened. */
function actions(contact: SearchIndexInput['contact'], projects: SearchProject[]): SearchIndexEntry[] {
  return [
    entry({ title: 'Save my CV as a PDF', group: 'actions', url: '/cv#print', summary: 'Opens the CV, ready to print or save.', terms: 'cv, resume, download, pdf, print' }),
    ...projects
      .filter((project) => project.gallery === 'flagship')
      .map((project) => entry({ title: `Explore ${project.title}`, group: 'actions', url: `/projects/${project.slug}`, summary: oneLine(project.question ?? project.summary), terms: joined(project.searchTerms), figure: project.figure })),
    entry({ title: 'Check a certificate', group: 'actions', url: '/credentials', summary: 'Every certificate, with a link to verify it at the issuer.', terms: 'certificate, verify, proof, credentials' }),
    entry({ title: 'Write to me', group: 'actions', url: '/contact#inquiry', summary: 'A message, straight to my desk.', terms: 'contact, message, email, hire' }),
    ...(contact.channels.email ? [entry({ title: 'Show my email address', group: 'actions', url: '/contact#direct', terms: 'email, contact' })] : []),
    ...(contact.channels.whatsapp ? [entry({ title: 'Open WhatsApp', group: 'actions', url: '/contact#direct', terms: 'whatsapp, chat, contact' })] : []),
    ...(contact.bookingUrl ? [entry({ title: contact.bookingLabel ?? 'Book a conversation', group: 'actions', url: '/contact#direct', terms: 'call, meeting, book, contact' })] : []),
  ]
}

export function buildSearchIndex(input: SearchIndexInput): SearchIndexEntry[] {
  const { projects, rooms, notes, credentials, experience, education, decisions, skills, pages, contact } = input
  const credentialList = [
    ...credentials.programs.map((credential) => ({ credential, note: `${credential.courses.length > 0 ? `${credential.courses.length} courses` : 'Programme'}` })),
    ...credentials.programs.flatMap((program) => program.courses.map((credential) => ({ credential, note: 'Course' }))),
    ...credentials.standalone.map((credential) => ({ credential, note: 'Certificate' })),
  ]
  return [
    ...actions(contact, projects),
    ...pages.map((page) => entry({ title: page.label, group: 'pages', url: page.href, summary: page.note, terms: NAV_ENTRIES.find(({ key }) => key === page.key)?.label ?? null })),
    ...projects.map((project) =>
      entry({
        title: project.title,
        group: project.nature === 'research' ? 'research' : 'projects',
        url: `/projects/${project.slug}`,
        note: project.gallery === 'flagship' ? 'Flagship' : (labelFor(PROJECT_NATURES, project.nature) || null),
        summary: oneLine(project.question ?? project.summary),
        terms: joined(project.searchTerms, labelFor(PROJECT_CATEGORIES, project.category), stateOf(project), names([...project.skills, ...project.stack]), oneLine(project.summary, 300)),
        figure: project.figure,
        near: skillRefs([...project.skills, ...project.stack]),
      }),
    ),
    ...rooms.map((room) => {
      const project = projects.find((candidate) => candidate.slug === room.project)
      return entry({
        title: room.title,
        group: project?.nature === 'research' ? 'research' : 'projects',
        url: `/projects/${room.project}/${room.slug}`,
        note: room.projectTitle,
        summary: oneLine(room.lede),
        terms: oneLine(joined(room.label, room.searchTerms, room.blocks.map((block) => block.heading ?? '')), 300),
        figure: project?.figure ?? null,
        near: [{ title: room.projectTitle, url: `/projects/${room.project}` }, ...rooms.filter((other) => other.project === room.project && other !== room).map((other) => ({ title: other.title, url: `/projects/${other.project}/${other.slug}` }))].slice(0, NEAR_LIMIT),
      })
    }),
    ...experience.map((role) =>
      entry({
        title: role.organization ? `${role.organization.name}: ${role.role}` : role.role,
        group: 'experience',
        url: role.slug ? `/experience/${role.slug}` : '/experience#roles',
        note: when(role.period),
        summary: oneLine(role.summary),
        terms: joined(role.searchTerms, role.titles, names(role.stack)),
        near: skillRefs(role.stack),
      }),
    ),
    ...education.map((study) =>
      entry({
        title: study.title,
        group: 'education',
        url: study.slug ? `/education/${study.slug}` : '/education',
        note: when(study.period),
        summary: oneLine(study.institution?.name ?? study.programme),
        terms: joined(study.searchTerms, study.programme, study.modules.map((module) => module.name)),
        near: study.modules.flatMap((module) => (study.slug && module.slug ? [{ title: module.name, url: `/education/${study.slug}/${module.slug}` }] : [])).slice(0, NEAR_LIMIT),
      }),
    ),
    ...education.flatMap((study) =>
      study.modules.flatMap((module) =>
        study.slug && module.slug
          ? [
              entry({
                title: module.name,
                group: 'education',
                url: `/education/${study.slug}/${module.slug}`,
                note: 'Subject',
                summary: oneLine(module.summary ?? study.title),
                terms: joined(module.topics, names(module.skills)),
                near: skillRefs(module.skills),
              }),
            ]
          : [],
      ),
    ),
    ...skills.map(({ skill, learnedIn, usedIn }) =>
      entry({
        title: skill.name,
        group: 'skills',
        url: `/skills/${skill.slug}`,
        note: skill.kind === 'tool' ? 'Tool' : null,
        summary: usedIn.length > 0 ? oneLine(`Used in ${usedIn.map((project) => project.title).join(', ')}`) : learnedIn[0] ? oneLine(`Learned in ${learnedIn[0].title}`) : null,
        near: usedIn.slice(0, NEAR_LIMIT).map((project) => ({ title: project.title, url: project.href })),
      }),
    ),
    ...credentialList.map(({ credential, note }) =>
      entry({
        title: credential.title,
        group: 'credentials',
        url: credential.exhibit && credential.slug ? `/credentials/${credential.slug}` : '/credentials',
        note,
        summary: oneLine(joined(credential.issuer?.name, when(credential.period))),
        terms: joined(credential.searchTerms, credential.syllabus, names(credential.skills)),
        near: skillRefs(credential.skills),
      }),
    ),
    ...notes.map((note) => entry({ title: note.title, group: 'writing', url: `/writing/${note.slug}`, note: note.kind === 'essay' ? 'Essay' : 'Note', summary: oneLine(note.summary), terms: joined(note.searchTerms, note.tags) })),
    ...decisions.map((record) =>
      entry({ title: record.title, group: 'decisions', url: `/colophon#${record.slug}`, note: `Decision ${record.number}`, summary: oneLine(record.summary), terms: `ADR-${String(record.number).padStart(4, '0')}` }),
    ),
  ]
}

export async function listSearchIndex(): Promise<SearchIndexEntry[]> {
  const [projects, rooms, notes, credentials, experience, education, decisions, learning, menu, contact] = await Promise.all([
    listHomeProjects(),
    listRoomsInFull(),
    listNotes(),
    listCredentialsGrouped(),
    listExperience(),
    listEducation(),
    listDecisionRecords(),
    getLearning(),
    getMenu(),
    getContactPublic(),
  ])
  return buildSearchIndex({
    projects,
    rooms,
    notes,
    credentials,
    experience,
    education,
    decisions,
    contact,
    // A skill is offered only when its page has something to show, and an empty section is not offered.
    skills: learning.skills.filter(hasEvidence),
    pages: [...menu.navigation.header, ...menu.navigation.more],
  })
}

/** What the search needs besides the entries: the owner's meanings before the general ones. */
export async function getSearchWords(): Promise<{ meanings: [string, string][]; suggestions: string[] }> {
  const settings = await getNavigation()
  return {
    meanings: [...settings.synonyms.map(({ said, means }): [string, string] => [said, means]), ...COMMON_MEANINGS.map(([said, means]): [string, string] => [said, means])],
    suggestions: settings.suggestions,
  }
}

export const searchGroups = SEARCH_GROUPS
