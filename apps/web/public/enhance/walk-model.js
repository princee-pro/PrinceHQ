// @ts-check
/**
 * The walker of the investigation "How much should a learner explore?"
 * (research/exploration/run.py), rule for rule: a grid of nine by five, a
 * small reward close by, a large one far away, and Q-learning. Pure
 * functions: the server draws the first state with them, the browser the
 * rest, and a test compares them with the results of the experiment.
 */
import { sequence } from './models.js'

export const GRID = { columns: 9, rows: 5, start: 18, near: 2, far: 44, farReward: 10, discount: 0.95, rate: 0.2, episodes: 500, longest: 100 }
const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const CELLS = GRID.columns * GRID.rows
const NEXT = Array.from({ length: CELLS }, (_, cell) => {
  const [x, y] = [cell % GRID.columns, Math.floor(cell / GRID.columns)]
  return MOVES.map(([dx, dy]) => Math.min(Math.max(y + dy, 0), GRID.rows - 1) * GRID.columns + Math.min(Math.max(x + dx, 0), GRID.columns - 1))
})

/**
 * One walker, from the first step to the last.
 * @param {{ explore: number, expects: number, near: number, seed: number }} settings
 * explore: how often a step is random. expects: what every move is thought to be worth before anything is known.
 */
export function walk({ explore, expects, near, seed }) {
  const next = sequence(seed)
  const value = new Float64Array(CELLS * 4).fill(expects)
  const visits = new Uint32Array(CELLS)
  let earned = 0
  /** The best known move; equals are drawn by lot. @param {number} cell */
  const best = (cell) => {
    let [move, top, equals] = [0, -Infinity, 0]
    for (let m = 0; m < 4; m += 1) {
      const v = value[cell * 4 + m]
      if (v > top) [move, top, equals] = [m, v, 1]
      else if (v === top && next() < 1 / (equals += 1)) move = m
    }
    return move
  }
  for (let episode = 0; episode < GRID.episodes; episode += 1) {
    let at = GRID.start
    for (let step = 0; step < GRID.longest; step += 1) {
      visits[at] += 1
      const move = next() < explore ? Math.floor(next() * 4) : best(at)
      const to = NEXT[at][move]
      const reward = to === GRID.far ? GRID.farReward : to === GRID.near ? near : 0
      const over = to === GRID.far || to === GRID.near
      const after = over ? 0 : Math.max(value[to * 4], value[to * 4 + 1], value[to * 4 + 2], value[to * 4 + 3])
      value[at * 4 + move] += GRID.rate * (reward + GRID.discount * after - value[at * 4 + move])
      if (over) {
        earned += reward
        visits[to] += 1
        break
      }
      at = to
    }
  }
  // The way it would take now, without any more random steps.
  const way = [GRID.start]
  for (let step = 0; step < CELLS; step += 1) {
    const at = way[way.length - 1]
    if (at === GRID.near || at === GRID.far) break
    let move = 0
    for (let m = 1; m < 4; m += 1) if (value[at * 4 + m] > value[at * 4 + move]) move = m
    const to = NEXT[at][move]
    if (way.includes(to)) break
    way.push(to)
  }
  return { way, visits: [...visits], found: way[way.length - 1] === GRID.far, earned: earned / GRID.episodes }
}

/** Many walkers with the same settings: how many end up knowing the way to the large reward. @param {{ explore: number, expects: number, near: number, seed: number }} settings @param {number} count */
export function crowd(settings, count) {
  let [found, earned] = [0, 0]
  for (let i = 0; i < count; i += 1) {
    const one = walk({ ...settings, seed: settings.seed + 7919 * (i + 1) })
    if (one.found) found += 1
    earned += one.earned
  }
  return { found, count, earned: earned / count }
}

/** How dark a cell is drawn: by how often it was visited, in eight steps. @param {number} visits @param {number} most */
export const shade = (visits, most) => (visits === 0 ? 0 : Math.max(1, Math.round((Math.log1p(visits) / Math.log1p(most)) * 8)))
