import { isProjectFigure, PROJECT_FIGURES, type ProjectFigureKey } from '@/content/project-figures'

import { block, OBJECTS, site } from './objects'
import { type Ground, GROUNDS, PALETTES } from './palette'
import { LAB_ROOMS, type LabRoom, rooms } from './rooms'
import { asFile, type Standing, STANDINGS } from './scene'
import { sphere } from './sphere'

export { type Ground, GROUNDS, LAB_ROOMS, type LabRoom, type Standing, STANDINGS }

/**
 * The edition of the hand. It is in every address, so a visitor's browser may
 * keep a drawing for long; tests/unit/drawings.test.ts asks for a new number
 * when any picture changes.
 */
export const EDITION = 1

/** Drawings that belong to no project: the site with its pegs, and the block that explains the states. */
const MORE = { site, block } as const
type Key = ProjectFigureKey | keyof typeof MORE

/** The drawings a page can ask for by name, without those of the lab's rooms. */
export const DRAWINGS: string[] = [
  ...PROJECT_FIGURES.flatMap(({ value }) => STANDINGS.flatMap((standing) => (['dark', 'light'] as const).map((ground) => `${value}-${standing}-${ground}`))),
  ...STANDINGS.flatMap((standing) => (['dark', 'light'] as const).map((ground) => `block-${standing}-${ground}`)),
  'site-runs-brass',
  'core',
]

export const objectName = (key: Key, standing: Standing, ground: Ground): string => `${key}-${standing}-${ground}`
/** "lab-brrbbr": the first letter of how far each room is, in their order. */
export const labName = (standings: Partial<Record<LabRoom, Standing>>): string => `lab-${LAB_ROOMS.map((room) => (standings[room] ?? 'building')[0]).join('')}`

type Sheet = { file: string; width: number; height: number }
/** Drawn once. The names are few: every project in three states on four grounds, and the rooms as they stand. */
const drawn = new Map<string, Sheet>()

const isOne = <T extends string>(list: readonly T[], value: string | undefined): value is T => (list as readonly (string | undefined)[]).includes(value)

function draft(name: string) {
  if (name === 'core') return sphere()
  const lab = /^lab-([rbd]{6})$/.exec(name)
  if (lab) return rooms(PALETTES.light, Object.fromEntries(LAB_ROOMS.map((room, index) => [room, STANDINGS.find((standing) => standing.startsWith(lab[1][index]))])))
  const [, key, standing, ground] = /^([a-z-]+)-([a-z]+)-([a-z]+)$/.exec(name) ?? []
  if (!key || !isOne(STANDINGS, standing) || !isOne(GROUNDS, ground)) return null
  const draw = isProjectFigure(key) ? OBJECTS[key] : Object.hasOwn(MORE, key) ? MORE[key as keyof typeof MORE] : null
  return draw ? draw(PALETTES[ground], standing).draft() : null
}

/** The drawing behind a name, or null for a name that is none of ours. */
export function drawing(name: string): Sheet | null {
  const known = drawn.get(name)
  if (known) return known
  const made = draft(name)
  if (!made) return null
  const sheet = { file: asFile(made), width: Math.round(made.view[2]), height: Math.round(made.view[3]) }
  drawn.set(name, sheet)
  return sheet
}

export const drawingHref = (name: string): string => `/drawings/${name}.svg?e=${EDITION}`
