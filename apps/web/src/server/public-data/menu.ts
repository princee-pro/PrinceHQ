import 'server-only'

import { formatPeriod } from '@/content/format'
import { buildNavigation, type Navigation, type NavSection } from '@/content/navigation'
import { ownEntry } from '@/content/own-pages'
import { PROJECT_CATEGORIES_SHORT } from '@/content/options'
import type { Standing } from '@/drawing'
import type { ProjectFigureKey } from '@/content/project-figures'

import { listCredentialsGrouped } from './credentials'
import { listExhibits } from './exhibits'
import { getNavigation } from './globals'
import { listHomeProjects } from './projects'
import { listEducation, listExperience, studiesOf } from './record'
import { listOwnPages } from './own-pages'
import { listTourCards } from './tours'
import { remembered } from './remembered'
import { listWords } from './words'
import { listNotes } from './writing'

// The header's menus (ADR-0020). Every line is a published record, so a new
// project or role appears in the menu by being published.

export type MenuLink = { title: string; href: string; detail: string | null }
export type PublicMenu = {
  navigation: Navigation
  flagships: (MenuLink & { figure: ProjectFigureKey | null; standing: Standing })[]
  shelves: { title: string; href: string; links: MenuLink[] }[]
  roles: MenuLink[]
  studies: MenuLink[]
  /** Pages of the owner's that stand at the foot of every page. */
  foot: MenuLink[]
}

const SHELF = 8

export const getMenu = (): Promise<PublicMenu> => remembered('menu', readMenu)

async function readMenu(): Promise<PublicMenu> {
  const [settings, projects, experience, education, credentials, notes, exhibits, words, own, tours] = await Promise.all([
    getNavigation(),
    listHomeProjects(),
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
    listNotes(),
    listExhibits(),
    listWords(),
    listOwnPages(),
    listTourCards(),
  ])
  // A page with nothing on it is linked nowhere.
  const hidden: NavSection[] = [...(notes.length === 0 ? (['writing'] as const) : []), ...(exhibits.length === 0 ? (['exhibits'] as const) : []), ...(words.length === 0 ? (['words'] as const) : []), ...(tours.length === 0 ? (['tours'] as const) : [])]
  const link = (project: (typeof projects)[number]): MenuLink => ({ title: project.title, href: `/projects/${project.slug}`, detail: project.tagline ?? project.question })
  const library = projects.filter((project) => project.gallery !== 'flagship')
  return {
    navigation: buildNavigation(settings.items, hidden, own.flatMap((page) => ownEntry({ ...page, note: page.lede ?? '' }) ?? [])),
    flagships: projects.filter((project) => project.gallery === 'flagship').map((project) => ({ ...link(project), detail: project.tagline ?? project.summary, figure: project.figure, standing: project.standing })),
    shelves: PROJECT_CATEGORIES_SHORT.map((category) => {
      const own = library.filter((project) => project.category === category.value).map(link)
      const href = `/projects?field=${category.value}#kinds-title`
      // A panel is read at a glance. The rest is one step further.
      const links = own.length <= SHELF ? own : [...own.slice(0, SHELF - 1), { title: `All ${own.length}`, href, detail: null }]
      return { title: category.label, href, links }
    }).filter((shelf) => shelf.links.length > 0),
    roles: experience.flatMap((entry) =>
      entry.slug ? [{ title: entry.organization?.name ?? entry.role, href: `/experience/${entry.slug}`, detail: entry.period ? formatPeriod(entry.period) : null }] : [],
    ),
    studies: studiesOf(education, credentials.programs).flatMap((study) =>
      study.href ? [{ title: study.institution ?? study.title, href: study.href, detail: study.institution ? study.title : null }] : [],
    ),
    foot: own.filter((page) => page.place === 'footer').map((page) => ({ title: page.label, href: page.href, detail: null })),
  }
}
