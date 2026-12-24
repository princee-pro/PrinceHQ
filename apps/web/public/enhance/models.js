// @ts-check
/**
 * The mathematics behind the exhibits a visitor can work (ADR-0021). Pure
 * functions: the server draws the first state with them and the browser every
 * later one, so what is shown without scripts is the same model. All data
 * here is invented, and every exhibit says so.
 */

/** A repeatable sequence of numbers in [0, 1). @param {number} seed */
export function sequence(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/** A standard normal value from a sequence (Box and Muller). @param {() => number} next */
export const normal = (next) => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())

/** The value below which a standard normal falls with probability p (Acklam's approximation). @param {number} p */
export function quantile(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const tail = (/** @type {number} */ q) => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  if (p < 0.02425) return tail(Math.sqrt(-2 * Math.log(p)))
  if (p > 0.97575) return -tail(Math.sqrt(-2 * Math.log(1 - p)))
  const q = p - 0.5
  const r = q * q
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
}

// ---------------------------------------------------------------------------
// Survey weights: an invented town of 1,000 people, 300 in the centre and 700
// around it, asked one yes-or-no question.

export const TOWN = { centre: { people: 300, yes: 0.1 }, around: { people: 700, yes: 0.3 }, asked: 100 }
export const TOWN_TRUTH = (TOWN.centre.people * TOWN.centre.yes + TOWN.around.people * TOWN.around.yes) / (TOWN.centre.people + TOWN.around.people)

/**
 * What a sample says when `centre` of its 100 people live in the centre.
 * `raw` counts every answer once; `weighted` lets each stand for the people
 * of its place. `half` is the half-width of the 95% interval of each, and
 * `worth` how many equal answers the weighted sample is worth (Kish).
 * @param {number} centre
 */
export function survey(centre) {
  const around = TOWN.asked - centre
  const total = TOWN.centre.people + TOWN.around.people
  const raw = (centre * TOWN.centre.yes + around * TOWN.around.yes) / TOWN.asked
  const weights = { centre: TOWN.centre.people / centre, around: TOWN.around.people / around }
  const variance = (/** @type {{ people: number, yes: number }} */ place, /** @type {number} */ asked) => ((place.people / total) ** 2 * place.yes * (1 - place.yes)) / asked
  return {
    raw,
    weighted: TOWN_TRUTH,
    weights,
    half: { raw: 1.96 * Math.sqrt((raw * (1 - raw)) / TOWN.asked), weighted: 1.96 * Math.sqrt(variance(TOWN.centre, centre) + variance(TOWN.around, around)) },
    worth: (centre * weights.centre + around * weights.around) ** 2 / (centre * weights.centre ** 2 + around * weights.around ** 2),
  }
}

// ---------------------------------------------------------------------------
// A gap in two parts (Kitagawa, Oaxaca and Blinder): two invented rounds of a
// survey, two groups, one outcome. The split depends on the round you take as
// the reference, and both splits are correct.

export const ROUNDS = {
  first: { share: [0.7, 0.3], rate: [0.1, 0.3] },
  second: { share: [0.5, 0.5], rate: [0.12, 0.36] },
}

/** @param {'first' | 'second'} reference */
export function decompose(reference) {
  const at = (/** @type {number[]} */ share, /** @type {number[]} */ rate) => share.reduce((sum, value, index) => sum + value * rate[index], 0)
  const { first, second } = ROUNDS
  const before = at(first.share, first.rate)
  const after = at(second.share, second.rate)
  const rates = ROUNDS[reference].rate
  const composition = at(second.share, rates) - at(first.share, rates)
  return { before, after, gap: after - before, composition, remaining: after - before - composition }
}

// ---------------------------------------------------------------------------
// The price nobody paid: forty invented trades with a small edge at the middle
// price. A real order buys at the ask and sells at the bid.

export const TRADES = 40
export const EDGE = 0.8

/** The profit of each trade in pips at the middle price. */
export function trades(seed = 5) {
  const next = sequence(seed)
  const noise = Array.from({ length: TRADES }, () => normal(next) * 4)
  const mean = noise.reduce((sum, value) => sum + value, 0) / TRADES
  // Centred, so the average edge is exactly the one the text names.
  return noise.map((value) => value - mean + EDGE)
}

/** Running totals, starting at zero. @param {number[]} profits @param {number} cost per trade, in pips */
export function runningTotal(profits, cost = 0) {
  let sum = 0
  return [0, ...profits.map((profit) => (sum += profit - cost))]
}

// ---------------------------------------------------------------------------
// Fool the lab: strategies that are pure chance, chosen on the weeks shown and
// judged on the weeks set aside.

export const WEEKS = { shown: 78, kept: 26 }

/** Weekly returns of `count` strategies with no skill at all. @param {number} count @param {number} seed */
export function strategies(count, seed) {
  const next = sequence(seed)
  return Array.from({ length: count }, () => Array.from({ length: WEEKS.shown + WEEKS.kept }, () => normal(next)))
}

/** The yearly Sharpe ratio of weekly returns. @param {number[]} returns */
export function sharpe(returns) {
  const mean = returns.reduce((sum, value) => sum + value, 0) / returns.length
  const variance = returns.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (returns.length - 1)
  return (mean / Math.sqrt(variance)) * Math.sqrt(52)
}

/**
 * The Sharpe ratio the best of `count` skill-less strategies is expected to
 * show by luck (Bailey and López de Prado's approximation of the maximum).
 * @param {number} count
 */
export function luckyBest(count) {
  if (count < 2) return 0
  const gamma = 0.5772156649
  const units = (1 - gamma) * quantile(1 - 1 / count) + gamma * quantile(1 - 1 / (count * Math.E))
  return units * Math.sqrt(52 / WEEKS.shown)
}

/** A line through `values`, as an SVG path on a sheet. @param {number[]} values @param {{ x: (index: number) => number, y: (value: number) => number }} scale */
export const linePath = (values, { x, y }) => `M${values.map((value, index) => `${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join('L')}`

// ---------------------------------------------------------------------------
// The last one on the shelf: two buyers, one object, and an order that takes a
// moment. All times in milliseconds, invented.

export const ORDER = { looks: 20, writes: 120, longest: 200 }

/**
 * Two buyers press the button `delay` milliseconds apart. `together` is true
 * when looking at the shelf and taking the object are one move that nobody
 * can step into.
 * @param {number} delay @param {boolean} together
 */
export function lastOne(delay, together) {
  const first = { from: 0, looks: ORDER.looks, writes: ORDER.writes, sees: 1, sold: true }
  // In one move, the second has to wait until the first is finished.
  const waits = together ? Math.max(0, first.writes - (delay + ORDER.looks)) : 0
  const looks = delay + ORDER.looks + waits
  const sees = looks >= first.writes ? 0 : 1
  const second = { from: delay, looks, writes: sees === 1 ? delay + ORDER.writes : looks, sees, sold: sees === 1, waits }
  return { first, second, sold: 1 + (second.sold ? 1 : 0) }
}

// ---------------------------------------------------------------------------
// Questions asked in order, and the first "no" ends it. Each check: what is
// asked, whether it passes, and what is said when it does not.

/** @typedef {{ asks: string, pass: boolean, says: string }} Check */

/**
 * May this be published? The order in which the RENZ database asks.
 * @param {{ who: number, factor: boolean, picture: number }} state
 * who: 1 prepares, 2 may publish. picture: 1 own photograph, 2 an artist's impression, 3 rights unknown.
 * @returns {Check[]}
 */
export const publishChecks = ({ who, factor, picture }) => [
  { asks: 'Did this person confirm a second factor recently?', pass: factor, says: 'Refused. A password alone does not publish anything. The second factor has to be fresh as well.' },
  { asks: 'May this person publish?', pass: who === 2, says: 'Refused. Preparing a page and publishing it are two different rights, and this person has the first one.' },
  { asks: 'Is the picture what it claims to be?', pass: picture !== 2, says: 'Refused. An artist’s impression can never stand in for finished work. No role can switch this off, not even the owner’s.' },
  { asks: 'Are the rights to it confirmed?', pass: picture !== 3, says: 'Refused. Nobody has written down who took this photograph or that it may be shown. Not knowing counts as no.' },
]

/**
 * Who gets to read this sentence? The rules of this site, as public-data applies them.
 * @param {{ state: number, home: boolean, who: number }} state
 * state: 1 draft, 2 published and private, 3 published and public.
 * home: whether the project it belongs to is public. who: 1 a visitor, 2 me on the public address, 3 me previewing it in the Control Room.
 * @returns {Check[]}
 */
export const readChecks = ({ state, home, who }) => {
  const mine = who === 3
  return [
    { asks: 'Is it published?', pass: state !== 1 || mine, says: 'Page not found. It is a draft. The page does not say “you may not see this”, because that would already tell you something is there.' },
    { asks: 'Is it public?', pass: state === 3 || mine, says: 'Page not found. Published and public are two switches on purpose: a record can be finished and still be nobody’s business.' },
    { asks: 'Is everything it belongs to public?', pass: home || mine, says: 'Page not found. A page inside a private project is private, whatever its own switch says.' },
  ]
}
