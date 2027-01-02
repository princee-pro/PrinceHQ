import 'server-only'

import { COMPARE_HREF } from '@/content/compare'
import { formatPeriod, type Period } from '@/content/format'
import { NAV_ENTRIES, type NavEntry } from '@/content/navigation'
import { ENGAGEMENT_TYPES, labelFor, PART_STATES, PROJECT_CATEGORIES, PROJECT_NATURES, WORK_MODES } from '@/content/options'
import { stateOf } from '@/content/projects'
import { RESEARCH_KINDS, RESEARCH_PROGRESS, RESEARCH_SUBJECTS } from '@/content/research'
import { COMMON_MEANINGS, SEARCH_GROUPS, type SearchGroup } from '@/content/search-groups'
import { STAGE_WORDS } from '@/content/stage'
import { oneLine } from '@/content/text-search'

import type { PublicCredentialGroups } from './credentials'
import { listCredentialsGrouped } from './credentials'
import { getContactPublic, getNavigation, type PublicContact } from './globals'
import { getLearning, hasEvidence, type SkillEvidence } from './learning'
import { getMenu } from './menu'
import type { PublicHomeProject } from './projects'
import { listHomeProjects } from './projects'
import { listPublications, type PublicPublicationCard } from './publications'
import type { PublicEducation, PublicExperience } from './record'
import { listEducation, listExperience } from './record'
import { remembered } from './remembered'
import { listOwnPages, type OwnPageCard } from './own-pages'
import { listRoomsInFull, type PublicRoom } from './rooms'
import { listTourCards, type TourCard } from './tours'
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
  /** What the line itself does not say: where it stands, when, from whom. */
  facts: [string, string][]
  /** Where to go on from it: its pages, its skills, its courses. */
  links: SearchLinks[]
  /** Where somebody else confirms it. */
  check: { title: string; url: string } | null
}
export type SearchLinks = { label: string; items: { title: string; url: string }[] }

type SearchProject = Omit<PublicHomeProject, 'role' | 'tagline' | 'headline' | 'organizations' | 'links' | 'exhibits'>

export type SearchIndexInput = {
  projects: SearchProject[]
  rooms: PublicRoom[]
  own: OwnPageCard[]
  tours: TourCard[]
  notes: PublicNoteCard[]
  publications: PublicPublicationCard[]
  credentials: PublicCredentialGroups
  experience: PublicExperience[]
  education: PublicEducation[]
  decisions: PublicDecisionRecord[]
  skills: SkillEvidence[]
  pages: readonly NavEntry[]
  contact: Pick<PublicContact, 'channels' | 'bookingUrl' | 'bookingLabel'>
}

const LINK_LIMIT = 5
const joined = (...values: (string | null | undefined | string[])[]): string | null => values.flat().filter(Boolean).join(', ') || null
const skillRefs = (skills: { name: string; slug: string }[]) => skills.map((skill) => ({ title: skill.name, url: `/skills/${skill.slug}` }))
const hrefs = (refs: { title: string; href: string | null }[]) => refs.flatMap((ref) => (ref.href ? [{ title: ref.title, url: ref.href }] : []))
const projectRefs = (refs: { title: string; slug: string | null }[]) => refs.flatMap((ref) => (ref.slug ? [{ title: ref.title, url: `/projects/${ref.slug}` }] : []))
/** Groups that have something in them, each short enough to read at a glance. */
const links = (...groups: [string, SearchLinks['items']][]): SearchLinks[] => groups.filter(([, items]) => items.length > 0).map(([label, items]) => ({ label, items: items.slice(0, LINK_LIMIT) }))
const facts = (...pairs: [string, string | null | undefined][]): [string, string][] => pairs.filter((pair): pair is [string, string] => Boolean(pair[1]))
const names = (skills: { name: string }[]) => skills.map((skill) => skill.name)
const when = (period: Period | null): string | null => (period ? formatPeriod(period) : null)

function entry(fields: Partial<SearchIndexEntry> & Pick<SearchIndexEntry, 'title' | 'group' | 'url'>): SearchIndexEntry {
  return { note: null, summary: null, terms: null, facts: [], links: [], check: null, ...fields }
}

/** What a visitor can do from the search, for the channels the owner has opened. */
function actions(contact: SearchIndexInput['contact'], projects: SearchProject[], rooms: PublicRoom[]): SearchIndexEntry[] {
  return [
    entry({ title: 'Save my CV as a PDF', group: 'actions', url: '/cv#print', summary: 'Opens the CV, ready to print or save.', terms: 'cv, resume, download, pdf, print' }),
    ...projects
      .filter((project) => project.gallery === 'flagship')
      .map((project) => entry({ title: `Explore ${project.title}`, group: 'actions', url: `/projects/${project.slug}`, summary: oneLine(project.question ?? project.summary), terms: joined(project.searchTerms), facts: facts(['Status', project.stateNote ?? STAGE_WORDS[project.stage]]), links: links(['Inside', rooms.filter((room) => room.project === project.slug).map((room) => ({ title: room.title, url: `/projects/${project.slug}/${room.slug}` }))]) })),
    entry({ title: 'Check a certificate', group: 'actions', url: '/credentials', summary: 'Every certificate, with a link to verify it at the issuer.', terms: 'certificate, verify, proof, credentials' }),
    ...(projects.length > 1 ? [entry({ title: 'Compare projects', group: 'actions', url: COMPARE_HREF, summary: 'Two or three of them, side by side.', terms: 'compare, difference, versus, side by side' })] : []),
    entry({ title: 'Make this easier to read', group: 'actions', url: '#comfort', summary: 'Larger text, wider lines, stronger contrast, no movement.', terms: 'accessibility, font size, text size, contrast, motion, comfort, zoom' }),
    entry({ title: 'Write to me', group: 'actions', url: '/contact#inquiry', summary: 'A message, straight to my desk.', terms: 'contact, message, email, hire' }),
    ...(contact.channels.email ? [entry({ title: 'Show my email address', group: 'actions', url: '/contact#direct', terms: 'email, contact' })] : []),
    ...(contact.channels.whatsapp ? [entry({ title: 'Open WhatsApp', group: 'actions', url: '/contact#direct', terms: 'whatsapp, chat, contact' })] : []),
    ...(contact.bookingUrl ? [entry({ title: contact.bookingLabel ?? 'Book a conversation', group: 'actions', url: '/contact#direct', terms: 'call, meeting, book, contact' })] : []),
  ]
}

export function buildSearchIndex(input: SearchIndexInput): SearchIndexEntry[] {
  const { projects, rooms, own, tours, notes, publications, credentials, experience, education, decisions, skills, pages, contact } = input
  const credentialList = [
    ...credentials.programs.map((credential) => ({ credential, note: `${credential.courses.length > 0 ? `${credential.courses.length} courses` : 'Programme'}`, courses: credential.courses, partOf: null })),
    ...credentials.programs.flatMap((program) => program.courses.map((credential) => ({ credential, note: 'Course', courses: [], partOf: program.title }))),
    ...credentials.standalone.map((credential) => ({ credential, note: 'Certificate', courses: [], partOf: null })),
  ]
  const roomsOf = (slug: string) => rooms.filter((room) => room.project === slug).map((room) => ({ title: room.title, url: `/projects/${slug}/${room.slug}` }))
  const projectRef = (project: SearchProject) => ({ title: project.title, url: `/projects/${project.slug}` })
  /** What a visitor finds on a page of the menu. */
  const onPage: Partial<Record<NavEntry['key'], SearchLinks['items']>> = {
    projects: projects.filter(({ gallery }) => gallery === 'flagship').map(projectRef),
    research: [...publications.map((item) => ({ title: item.title, url: `/research/${item.slug}` })), ...projects.filter(({ nature }) => nature === 'research').map(projectRef)],
    experience: experience.flatMap((role) => (role.slug ? [{ title: role.organization?.name ?? role.role, url: `/experience/${role.slug}` }] : [])),
    education: education.flatMap((study) => (study.slug ? [{ title: study.institution?.name ?? study.title, url: `/education/${study.slug}` }] : [])),
    credentials: credentials.programs.flatMap((program) => (program.exhibit && program.slug ? [{ title: program.title, url: `/credentials/${program.slug}` }] : [])),
    writing: notes.map((note) => ({ title: note.title, url: `/writing/${note.slug}` })),
  }
  return [
    ...actions(contact, projects, rooms),
    ...pages.map((page) => entry({ title: page.label, group: 'pages', url: page.href, summary: page.note, terms: NAV_ENTRIES.find(({ key }) => key === page.key)?.label ?? null, links: links(['On it', onPage[page.key] ?? []]) })),
    ...tours.map((tour) => entry({ title: `A tour: ${tour.title}`, group: 'pages', url: tour.href, summary: oneLine(tour.question), terms: joined(tour.searchTerms, 'guided tour, start here, where to begin, short') })),
    ...own.map((page) =>
      entry({
        title: page.title,
        group: 'pages',
        url: page.href,
        note: page.parent?.title ?? null,
        summary: oneLine(page.lede),
        terms: joined(page.searchTerms, page.label),
        links: links(['More on this', own.filter((other) => other.parent?.slug === page.slug).map((other) => ({ title: other.title, url: other.href }))]),
      }),
    ),
    ...projects.map((project) =>
      entry({
        title: project.title,
        group: project.nature === 'research' ? 'research' : 'projects',
        url: `/projects/${project.slug}`,
        note: project.gallery === 'flagship' ? 'Major project' : (labelFor(PROJECT_NATURES, project.nature) || null),
        summary: oneLine(project.question ?? project.summary),
        terms: joined(project.searchTerms, labelFor(PROJECT_CATEGORIES, project.category), stateOf(project), names([...project.skills, ...project.stack]), oneLine(project.summary, 300)),
        facts: facts(['Status', project.stateNote ?? STAGE_WORDS[project.stage]], ['Field', labelFor(PROJECT_CATEGORIES, project.category)]),
        links: links(['Inside', roomsOf(project.slug)], ['It shows', skillRefs([...project.skills, ...project.stack])]),
      }),
    ),
    ...publications.map((item) =>
      entry({
        title: item.title,
        group: 'research',
        url: `/research/${item.slug}`,
        note: labelFor(RESEARCH_KINDS, item.kind) || null,
        summary: oneLine(item.finding ?? item.question ?? item.abstract),
        terms: joined(item.searchTerms, item.subjects.map((subject) => labelFor(RESEARCH_SUBJECTS, subject)), item.methods, oneLine(item.question, 300)),
        facts: facts(['How far it is', labelFor(RESEARCH_PROGRESS, item.progress)], ['Fields', joined(item.subjects.map((subject) => labelFor(RESEARCH_SUBJECTS, subject)))]),
        links: links(['Belongs to', projectRefs(item.projects)]),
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
        facts: facts(['How far it is', labelFor(PART_STATES, room.state)]),
        links: links(
          ['On this page', room.blocks.flatMap((block) => (block.heading ? [{ title: block.heading, url: `/projects/${room.project}/${room.slug}#${block.id}` }] : []))],
          [`Also in ${room.projectTitle}`, [{ title: 'Its first page', url: `/projects/${room.project}` }, ...roomsOf(room.project).filter(({ title }) => title !== room.title)]],
        ),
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
        facts: facts(['Kind of work', labelFor(ENGAGEMENT_TYPES, role.engagementType)], ['Where', joined(role.location, labelFor(WORK_MODES, role.mode)?.toLowerCase())]),
        links: links(['Skills it used', skillRefs(role.stack)], ['Connected projects', projectRefs(role.projects)]),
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
        links: links(['Subjects', study.modules.flatMap((module) => (study.slug && module.slug ? [{ title: module.name, url: `/education/${study.slug}/${module.slug}` }] : []))]),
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
                facts: facts(['Part of', study.title], ['School', study.institution?.name]),
                links: links(['Skills it taught', skillRefs(module.skills)], ['Projects that apply it', projectRefs(module.projects)]),
              }),
            ]
          : [],
      ),
    ),
    ...skills.map(({ skill, learnedIn, usedIn, practisedAt }) => {
      // A design uses nothing yet (ADR-0031).
      const [built, designs] = [usedIn.filter((project) => project.built), usedIn.filter((project) => !project.built)]
      const listed = (refs: { title: string }[]) => refs.map(({ title }) => title).join(', ')
      return entry({
        title: skill.name,
        group: 'skills',
        url: `/skills/${skill.slug}`,
        note: skill.kind === 'tool' ? 'Tool' : null,
        summary: built.length > 0 ? oneLine(`Used in ${listed(built)}`) : learnedIn[0] ? oneLine(`Learned in ${learnedIn[0].title}`) : designs.length > 0 ? oneLine(`In the design of ${listed(designs)}`) : null,
        links: links(['Used in', hrefs(built)], ['In designs, not built yet', hrefs(designs)], ['Learned in', hrefs(learnedIn)], ['Practised as', hrefs(practisedAt.map((role) => ({ title: role.from ? `${role.title}, ${role.from}` : role.title, href: role.href })))]),
      })
    }),
    ...credentialList.map(({ credential, note, courses, partOf }) =>
      entry({
        title: credential.title,
        group: 'credentials',
        url: credential.exhibit && credential.slug ? `/credentials/${credential.slug}` : '/credentials',
        note,
        summary: oneLine(joined(credential.issuer?.name, when(credential.period))),
        terms: joined(credential.searchTerms, credential.syllabus, names(credential.skills)),
        facts: facts(['Part of', partOf]),
        links: links(['Courses', courses.flatMap((course) => (course.exhibit && course.slug ? [{ title: course.title, url: `/credentials/${course.slug}` }] : []))], ['Skills it taught', skillRefs(credential.skills)]),
        check: credential.verificationUrl ? { title: 'Check it at the issuer', url: credential.verificationUrl } : null,
      }),
    ),
    ...notes.map((note) => entry({ title: note.title, group: 'writing', url: `/writing/${note.slug}`, note: note.kind === 'essay' ? 'Essay' : 'Note', summary: oneLine(note.summary), terms: joined(note.searchTerms, note.tags) })),
    ...decisions.map((record) =>
      entry({ title: record.title, group: 'decisions', url: `/colophon#${record.slug}`, note: `Decision ${record.number}`, summary: oneLine(record.summary), terms: `ADR-${String(record.number).padStart(4, '0')}` }),
    ),
  ]
}

export const listSearchIndex = (): Promise<SearchIndexEntry[]> => remembered('search-index', readSearchIndex)

async function readSearchIndex(): Promise<SearchIndexEntry[]> {
  const [projects, rooms, own, tours, notes, publications, credentials, experience, education, decisions, learning, menu, contact] = await Promise.all([
    listHomeProjects(),
    listRoomsInFull(),
    listOwnPages(),
    listTourCards(),
    listNotes(),
    listPublications(),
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
    own,
    tours,
    notes,
    publications,
    credentials,
    experience,
    education,
    decisions,
    contact,
    // A skill is offered only when its page has something to show, and an empty section is not offered.
    skills: learning.skills.filter(hasEvidence),
    // A page of the owner's has its own line, with its words.
    pages: [...menu.navigation.header, ...menu.navigation.more].filter(({ key }) => !key.startsWith('own:')),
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
