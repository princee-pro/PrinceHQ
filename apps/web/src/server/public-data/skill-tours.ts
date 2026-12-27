import 'server-only'

import type { Passage, SkillTour, TourProject } from '@/content/skill-tour'
import { skillTour } from '@/content/skill-tour'
import { richTextToPlain } from '@/content/text-search'

import type { PublicBlock } from './blocks'
import type { PublicCredential } from './credentials'
import { type Learning, type SkillEvidence } from './learning'
import { listProjectsInFull } from './projects'
import { remembered } from './remembered'
import { listRoomsInFull } from './rooms'

// The tour of a skill (ADR-0042): made from what the public data functions
// return, each record already checked. A record that is withdrawn takes its
// stop with it, and nobody maintains a list.

/** Names, states and addresses are no sentences of his. */
const SILENT = new Set(['id', 'type', 'look', 'heading', 'state', 'status', 'kind', 'basis', 'exhibitKey', 'url', 'sourceUrl', 'graph', 'image', 'material', 'table', 'specimenId', 'rows'])

function wordsIn(value: unknown, name = ''): string[] {
  if (SILENT.has(name)) return []
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap((item) => wordsIn(item))
  if (typeof value !== 'object' || value === null) return []
  if ('root' in value) return [richTextToPlain(value)]
  return Object.entries(value).flatMap(([key, item]) => wordsIn(item, key))
}
const passagesOf = (href: string, blocks: readonly PublicBlock[]): Passage[] => blocks.map((block) => ({ href, part: block.id, heading: block.heading, words: wordsIn(block).join(' ') }))

/** The words of every project, on its first page and on the pages inside it. */
const projectPassages = (): Promise<Map<string, Passage[]>> =>
  remembered('project-passages', async () => {
    const [projects, rooms] = await Promise.all([listProjectsInFull(), listRoomsInFull()])
    return new Map(
      projects.map((project) => {
        const home = `/projects/${project.slug}`
        return [project.slug, [...passagesOf(home, project.blocks), ...rooms.filter((room) => room.project === project.slug).flatMap((room) => passagesOf(`${home}/${room.slug}`, room.blocks))]]
      }),
    )
  })

const proofs = ({ programmes, standalone }: Pick<Learning, 'programmes' | 'standalone'>): Map<string, { credential: PublicCredential; part: boolean }> =>
  new Map([...programmes.flatMap((programme) => [{ credential: programme, part: false }, ...programme.courses.map((course) => ({ credential: course, part: true }))]), ...standalone.map((credential) => ({ credential, part: false }))].map((item) => [`c${item.credential.id}`, item]))

export async function getSkillTour({ skill, learnedIn, practisedAt, usedIn }: SkillEvidence, learning: Learning): Promise<SkillTour | null> {
  const [passages, credentials] = [await projectPassages(), proofs(learning)]
  return skillTour({
    slug: skill.slug,
    name: skill.name,
    courses: learnedIn.map((source) => {
      const { credential, part } = credentials.get(source.id) ?? { credential: null, part: true }
      return { title: source.title, href: source.href, from: source.from, part, topics: source.topics, finished: credential?.completedOn?.slice(0, 10) ?? null, period: credential?.period ?? null, proven: Boolean(credential?.verificationUrl || credential?.certificate) }
    }),
    roles: practisedAt,
    projects: usedIn.map((project): TourProject => ({ title: project.title, href: project.href, slug: project.slug, stateNote: project.stateNote, built: project.built, passages: passages.get(project.slug) ?? [] })),
  })
}

/** The skills with the longest way to show, for the page of all tours. */
export async function listSkillTours(learning: Learning, limit: number): Promise<{ slug: string; name: string; stops: number }[]> {
  const tours = await Promise.all(learning.skills.map(async (item) => ({ item, tour: await getSkillTour(item, learning) })))
  return tours
    .flatMap(({ item, tour }) => (tour ? [{ slug: item.skill.slug, name: item.skill.name, stops: tour.stops.length, all: tour.stops.length + tour.left }] : []))
    .sort((a, b) => b.all - a.all || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map(({ slug, name, stops }) => ({ slug, name, stops }))
}
