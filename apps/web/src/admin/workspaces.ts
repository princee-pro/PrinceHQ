import type { PreviewCollection, PreviewGlobal } from '@/content/preview'

// The Control Room's map (ADR-0025). Seven workspaces, and every collection,
// global and view in exactly one of them: tests/unit/workspaces.test.ts fails
// when something new is added to Payload and not here. The rail shows only the
// workspaces, so the navigation grows sideways into lists, never downwards.

export type WorkspaceKey = 'overview' | 'work' | 'record' | 'site' | 'library' | 'people' | 'system'

export type OtherCollection = 'operations' | 'chronicle' | 'templates' | 'media' | 'files' | 'inquiries' | 'users'
export type AdminCollection = PreviewCollection | OtherCollection

export type Place = {
  label: string
  href: string
  /** What the owner does there, in one line. Also what the search matches. */
  hint: string
  collection?: AdminCollection
  global?: PreviewGlobal
  /** The word on the button that makes one, when he can. */
  create?: string
}

export type Workspace = { key: WorkspaceKey; label: string; href: string; title: string; hint: string; places: Place[] }

const collection = (slug: AdminCollection, label: string, hint: string, create?: string): Place => ({ label, hint, create, collection: slug, href: `/admin/collections/${slug}` })
const global = (slug: PreviewGlobal, label: string, hint: string): Place => ({ label, hint, global: slug, href: `/admin/globals/${slug}` })
const studio = (key: WorkspaceKey) => `/admin/studio/${key}`

export const WORKSPACES: readonly Workspace[] = [
  {
    key: 'overview',
    label: 'Overview',
    href: '/admin',
    title: 'Overview',
    hint: 'What needs you, and what you were doing.',
    places: [
      { label: 'Today', href: '/admin', hint: 'What needs you, what you were doing, and what is on the site.' },
      { label: 'Publishing', href: '/admin/publishing', hint: 'Changes that wait, what they would change, and what went live lately.' },
      { label: 'To confirm', href: '/admin/confirm', hint: 'What only you can say: the skills of each school, course, role and project, when you met them, and the texts that wait for your reading.' },
      { label: 'What was public', href: '/admin/history', hint: 'Every change of what visitors can read, day by day, and the way back.', collection: 'chronicle' },
      { label: 'Changes to many', href: '/admin/many', hint: 'What you changed in many records at once, and the way to take it back.', collection: 'operations' },
      { label: 'Website health', href: '/admin/health', hint: 'Broken links, missing texts, and connections worth making.' },
    ],
  },
  {
    key: 'work',
    label: 'Work',
    href: studio('work'),
    title: 'Work',
    hint: 'Projects, their pages, files to take home, writing and decisions.',
    places: [
      collection('projects', 'Projects', 'Every project, from flagship to design study.', 'project'),
      collection('rooms', 'Project pages', 'The pages inside a project, with their exhibits.', 'project page'),
      collection('materials', 'Downloads', 'Notebooks, documents and the CV, each with its checks and its switch.', 'download'),
      collection('publications', 'Research', 'Investigations, technical notes and open questions, with their data, limits and references.', 'publication'),
      collection('notes', 'Writing', 'Essays and notes.', 'article'),
      collection('decision-records', 'Decisions', 'The decisions behind this site.', 'decision'),
    ],
  },
  {
    key: 'record',
    label: 'Record',
    href: studio('record'),
    title: 'Record',
    hint: 'Who you are: roles, schools, certificates and skills.',
    places: [
      collection('experience', 'Experience', 'Your roles, one record each.', 'role'),
      collection('education', 'Education', 'Your schools, their subjects and dates.', 'school'),
      collection('credentials', 'Certificates', 'Programmes and their courses, with the proof.', 'certificate'),
      collection('skills', 'Skills', 'Skills and tools, and what shows them.', 'skill'),
      collection('organizations', 'Organisations', 'Employers, schools and issuers.', 'organisation'),
      global('profile', 'Profile', 'Your name, your title, your portrait and the paragraph on the CV.'),
      global('about', 'About', 'Your story in your own words, and your languages.'),
    ],
  },
  {
    key: 'site',
    label: 'Site',
    href: studio('site'),
    title: 'Site',
    hint: 'Every page of the site: what there is, how it looks, what it is called and where a link to it stands.',
    places: [
      { label: 'All pages', href: '/admin/map', hint: 'The whole site as a tree: every page, where it stands and whether visitors see it.' },
      { label: 'Shared links', href: '/admin/shares', hint: 'What somebody sees when you send a link: the picture, the title and the sentence of each page.' },
      collection('pages', 'Pages of your own', 'Pages you make yourself, with their own address and place in the menu.', 'page of your own'),
      collection('tours', 'Guided tours', 'Short ways through your site for a recruiter, an engineer, a professor.', 'guided tour'),
      collection('templates', 'Templates', 'Parts of a page, and whole pages, that you keep to use again.'),
      global('home', 'Homepage', 'Its texts, the order of its sections, motion and effects.'),
      global('wings', 'Page texts', 'The heading and the introduction of each section.'),
      global('navigation', 'Menus and search', 'What is in the menu, in which order, and under which name.'),
      global('words', 'Plain words', 'Technical words, explained in a sentence.'),
      global('site-settings', 'Site settings', 'The name of the site and its description for search engines.'),
    ],
  },
  {
    key: 'library',
    label: 'Library',
    href: studio('library'),
    title: 'Library',
    hint: 'Pictures and files, and where each one is used.',
    places: [collection('media', 'Pictures', 'Images, with their descriptions.', 'picture'), collection('files', 'Files', 'Notebooks and PDFs. Private until a download offers them.', 'file')],
  },
  {
    key: 'people',
    label: 'People',
    href: studio('people'),
    title: 'People',
    hint: 'Who wrote to you, and how people can reach you.',
    places: [
      collection('inquiries', 'Messages', 'What visitors wrote through the contact page.'),
      global('contact', 'Contact page', 'Which ways to reach you are open, and what a visitor gets.'),
      global('profiles', 'Public profiles', 'LinkedIn, GitHub and the others.'),
    ],
  },
  {
    key: 'system',
    label: 'System',
    href: studio('system'),
    title: 'System',
    hint: 'Your account, copies of your content and the way back.',
    places: [
      { label: 'Copies and recovery', href: '/admin/recovery', hint: 'Take a full copy, see the backups on this machine, and go back to an earlier version.' },
      collection('users', 'Account', 'Your sign-in for the Control Room.'),
    ],
  },
]

export const isWorkspace = (value: string | null | undefined): value is WorkspaceKey => WORKSPACES.some(({ key }) => key === value)
export const workspaceOf = (key: WorkspaceKey): Workspace => WORKSPACES.find((workspace) => workspace.key === key) as Workspace

/** Where a path of the Control Room belongs: its workspace, and the place inside it. */
export function locate(pathname: string): { workspace: WorkspaceKey; place: Place | null } {
  const path = pathname.replace(/\/+$/, '') || '/admin'
  for (const workspace of WORKSPACES) {
    if (workspace.href === path && workspace.key !== 'overview') return { workspace: workspace.key, place: null }
    for (const place of workspace.places) {
      if (path === place.href || (place.href !== '/admin' && path.startsWith(`${place.href}/`))) return { workspace: workspace.key, place }
    }
  }
  if (path === '/admin/account') return { workspace: 'system', place: null }
  if (path === '/admin/review') return { workspace: 'overview', place: workspaceOf('overview').places[1] }
  return { workspace: 'overview', place: null }
}

export const placeOf = (slug: AdminCollection | PreviewGlobal): Place => WORKSPACES.flatMap(({ places }) => places).find((place) => place.collection === slug || place.global === slug) as Place

/** One of them, in lower case: "project page". Globals are named by their label. */
export const nounOf = (slug: AdminCollection): string => placeOf(slug).create ?? (slug === 'inquiries' ? 'message' : 'account')
