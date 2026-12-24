import 'server-only'

import { formatPeriod } from '@/content/format'
import { buildNavigation, type Navigation, type NavSection } from '@/content/navigation'
import { PROJECT_CATEGORIES_SHORT } from '@/content/options'
import type { ProjectFigureKey } from '@/content/project-figures'

import { listCredentialsGrouped } from './credentials'
import { listExhibits } from './exhibits'
import { getNavigation } from './globals'
import { listHomeProjects } from './projects'
import { listEducation, listExperience, studiesOf } from './record'
import { listWords } from './words'
import { listNotes } from './writing'

// The header's menus (ADR-0020). Every line is a published record, so a new
// project or role appears in the menu by being published.

export type MenuLink = { title: string; href: string; detail: string | null }
export type PublicMenu = {
  navigation: Navigation
  flagships: (MenuLink & { figure: ProjectFigureKey | null })[]
  shelves: { title: string; href: string; links: MenuLink[] }[]
  roles: MenuLink[]
  studies: MenuLink[]
}

export async function getMenu(): Promise<PublicMenu> {
  const [settings, projects, experience, education, credentials, notes, exhibits, words] = await Promise.all([
    getNavigation(),
    listHomeProjects(),
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
    listNotes(),
    listExhibits(),
    listWords(),
  ])
  // A page with nothing on it is linked nowhere.
  const hidden: NavSection[] = [...(notes.length === 0 ? (['writing'] as const) : []), ...(exhibits.length === 0 ? (['exhibits'] as const) : []), ...(words.length === 0 ? (['words'] as const) : [])]
  const link = (project: (typeof projects)[number]): MenuLink => ({ title: project.title, href: `/projects/${project.slug}`, detail: project.tagline ?? project.question })
  const library = projects.filter((project) => project.gallery !== 'flagship')
  return {
    navigation: buildNavigation(settings.items, hidden),
    flagships: projects.filter((project) => project.gallery === 'flagship').map((project) => ({ ...link(project), detail: project.tagline ?? project.summary, figure: project.figure })),
    shelves: PROJECT_CATEGORIES_SHORT.map((category) => ({
      title: category.label,
      href: `/projects#${category.value}`,
      links: library.filter((project) => project.category === category.value).map(link),
    })).filter((shelf) => shelf.links.length > 0),
    roles: experience.flatMap((entry) =>
      entry.slug ? [{ title: entry.organization?.name ?? entry.role, href: `/experience/${entry.slug}`, detail: entry.period ? formatPeriod(entry.period) : null }] : [],
    ),
    studies: studiesOf(education, credentials.programs).flatMap((study) =>
      study.href ? [{ title: study.institution ?? study.title, href: study.href, detail: study.institution ? study.title : null }] : [],
    ),
  }
}
