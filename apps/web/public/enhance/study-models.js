// @ts-check
/**
 * The mathematics behind the exhibits of the design studies (S7-D). Pure
 * functions, used by the server for the first state and by the browser for
 * every later one. All data is invented, and every exhibit says so.
 */
import { normal, sequence } from './models.js'

// ---------------------------------------------------------------------------
// MarketPulse: twelve weeks of one price, and three weeks nobody reported.

export const PRICES = { reported: [410, 415, 405, 420, 440, null, null, null, 455, 430, 425, 420], from: 5, to: 8 }
/** What the price really did in those weeks, by what really happened. Null: there was nothing to buy. */
export const HAPPENED = /** @type {const} */ ({
  1: { name: 'Nobody went to the market', real: [445, 450, 452] },
  2: { name: 'There was nothing on sale', real: [null, null, null] },
  3: { name: 'The price doubled, and the report was lost', real: [610, 880, 640] },
})
const mean = (/** @type {number[]} */ values) => values.reduce((sum, value) => sum + value, 0) / values.length
/** What a chart that joins the dots says about the missing weeks. */
export const joined = () => {
  const [before, after] = [/** @type {number} */ (PRICES.reported[PRICES.from - 1]), /** @type {number} */ (PRICES.reported[PRICES.to])]
  const steps = PRICES.to - PRICES.from + 1
  return Array.from({ length: PRICES.to - PRICES.from }, (_, index) => before + ((after - before) * (index + 1)) / steps)
}
/** The highest price of the quarter, as reported and as it was. @param {1 | 2 | 3} cause */
export const highest = (cause) => {
  const seen = Math.max(...PRICES.reported.filter((price) => price !== null))
  return { seen, real: Math.max(seen, ...HAPPENED[cause].real.map((price) => price ?? 0)) }
}

// ---------------------------------------------------------------------------
// ImpactLab: two groups, before and after. Only one of them had the programme.

export const EFFECT = { before: 40, after: 52, other: 38 }
/**
 * @param {number} anyway how much the group without the programme gained by itself
 * @param {boolean} apart whether the two groups were already moving apart before it began
 */
export function effect(anyway, apart) {
  const naive = EFFECT.after - EFFECT.before
  return { naive, difference: naive - anyway, expected: EFFECT.before + anyway, trusted: !apart }
}

// ---------------------------------------------------------------------------
// RetailSignal: weekly sales with a slow swing and chance. A model of growing
// cleverness is fitted to the first weeks and judged on the ones after them.

export const SALES = { learned: 18, later: 8, most: 9 }
/** Weekly sales of one invented product. */
export function sales(seed = 7) {
  const next = sequence(seed)
  return Array.from({ length: SALES.learned + SALES.later }, (_, week) => 60 + 12 * Math.sin((week / 26) * 2 * Math.PI) + normal(next) * 6)
}
/** Position of a week on [-1, 1], where the weeks learned from end at about 0.4. @param {number} week */
const place = (week) => (2 * week) / (SALES.learned + SALES.later - 1) - 1
/** The first `count` Chebyshev polynomials at x. @param {number} x @param {number} count */
function basis(x, count) {
  const values = [1, x]
  while (values.length < count) values.push(2 * x * values[values.length - 1] - values[values.length - 2])
  return values.slice(0, count)
}
/** Least squares by the normal equations, solved by elimination with pivots. @param {number[][]} rows @param {number[]} wanted */
function solve(rows, wanted) {
  const size = rows[0].length
  const table = Array.from({ length: size }, (_, i) => [...Array.from({ length: size }, (_, j) => rows.reduce((sum, row) => sum + row[i] * row[j], 0) + (i === j ? 1e-9 : 0)), rows.reduce((sum, row, at) => sum + row[i] * wanted[at], 0)])
  for (let column = 0; column < size; column += 1) {
    const best = table.reduce((found, row, at) => (at >= column && Math.abs(row[column]) > Math.abs(table[found][column]) ? at : found), column)
    ;[table[column], table[best]] = [table[best], table[column]]
    for (let at = 0; at < size; at += 1) {
      if (at === column) continue
      const factor = table[at][column] / table[column][column]
      for (let item = column; item <= size; item += 1) table[at][item] -= factor * table[column][item]
    }
  }
  return table.map((row, at) => row[size] / row[at])
}
/**
 * A line that leaves the picture ends at its edge, instead of running along it as if that were a value.
 * @param {number[]} values @param {{ x: (index: number) => number, y: (value: number) => number, top: number, bottom: number }} frame
 */
export function cutLine(values, { x, y, top, bottom }) {
  let path = ''
  for (let at = 1; at < values.length; at += 1) {
    const [x1, x2, y1, y2] = [x(at - 1), x(at), y(values[at - 1]), y(values[at])]
    const inside = (/** @type {number} */ value) => value >= top && value <= bottom
    if (!inside(y1) && !inside(y2)) continue
    const edge = (y1 < top || y2 < top) ? top : bottom
    const where = x1 + ((x2 - x1) * (edge - y1)) / (y2 - y1 || 1)
    const [from, to] = [inside(y1) ? [x1, y1] : [where, edge], inside(y2) ? [x2, y2] : [where, edge]]
    if (path === '' || !inside(y1)) path += `M${from[0].toFixed(1)} ${from[1].toFixed(1)}`
    path += `L${to[0].toFixed(1)} ${to[1].toFixed(1)}`
  }
  return path
}
/** @param {number} parts how many parts the model may use: 1 is a flat line */
export function forecast(parts, seed = 7) {
  const real = sales(seed)
  const weeks = real.map((_, week) => basis(place(week), parts))
  const weights = solve(weeks.slice(0, SALES.learned), real.slice(0, SALES.learned))
  const model = weeks.map((row) => row.reduce((sum, value, at) => sum + value * weights[at], 0))
  const miss = (/** @type {number[]} */ guess, /** @type {number} */ from, /** @type {number} */ to) => mean(real.slice(from, to).map((value, at) => Math.abs(value - guess[from + at])))
  const lastWeek = real.map((_, week) => real[Math.max(0, week - 1)])
  return { real, model, learned: miss(model, 0, SALES.learned), later: miss(model, SALES.learned, real.length), simple: miss(lastWeek, SALES.learned, real.length) }
}

// ---------------------------------------------------------------------------
// FlowDesk: a decision, a message about it, and a computer that stops.

/**
 * @param {number} stops 1 never, 2 before the decision is saved, 3 after it is saved, 4 right after the message left
 * @param {boolean} together whether the message is written down in the same move as the decision
 */
export function decide(stops, together) {
  const saved = stops !== 2
  if (!saved) return { saved, sent: 0, told: false, says: 'Nothing was saved, and nobody was told. That is a clean failure: the person sees an error and presses again.' }
  if (stops === 1) return { saved, sent: 1, told: true, says: 'Saved, and the person who asked was told. Nothing went wrong, so the two designs look the same. They always do on a good day.' }
  if (!together) {
    return stops === 3
      ? { saved, sent: 0, told: false, says: 'The request is approved, and nobody will ever know. The system is certain that it did its work. No error is shown anywhere.' }
      : { saved, sent: 1, told: true, says: 'The message had left just before. Saved, and told: this time it was luck.' }
  }
  return stops === 3
    ? { saved, sent: 1, told: true, says: 'When the computer starts again, it finds a note: a message still has to go out. It sends it. Late, and not lost.' }
    : { saved, sent: 2, told: true, says: 'The note was not crossed out in time, so the message goes out twice. Both carry the same number, and whoever receives it throws the second away. Twice is easier to repair than never.' }
}

// ---------------------------------------------------------------------------
// VerityLab: twelve questions. For each, how strongly the best passage found
// supports the answer, and whether the answer is in fact right.

/** @type {readonly [number, boolean][]} */
export const ANSWERS = [[0.97, true], [0.93, true], [0.9, true], [0.86, true], [0.82, false], [0.78, true], [0.71, true], [0.62, false], [0.55, true], [0.44, false], [0.31, false], [0.18, false]]
/** @param {number} bar how sure it has to be before it answers */
export function answers(bar) {
  const given = ANSWERS.filter(([sure]) => sure >= bar)
  const wrong = given.filter(([, right]) => !right).length
  return { given: given.length, right: given.length - wrong, wrong, silent: ANSWERS.length - given.length, kept: ANSWERS.filter(([sure, right]) => sure < bar && right).length }
}

// ---------------------------------------------------------------------------
// DocuLens: one invented receipt, read by a machine. Box: x, y, width, height.

export const RECEIPT = {
  lines: [
    { name: 'Notebooks', price: 1200 },
    { name: 'Pens', price: 450 },
    { name: 'A stapler', price: 2350 },
  ],
  fields: [
    { key: 'shop', name: 'The shop', reads: 'Imaginary Stationers', sure: 0.99, box: [70, 34, 190, 26] },
    { key: 'date', name: 'The date', reads: '12 March', sure: 0.97, box: [70, 66, 90, 22] },
    { key: 'pens', name: 'The price of the pens', reads: '450', sure: 0.95, box: [292, 142, 58, 24] },
    { key: 'total', name: 'The total', reads: '4000', sure: 0.98, box: [276, 214, 74, 28] },
  ],
  /** What the same machine makes of the total when the paper is creased. */
  creased: { reads: '1000', sure: 0.61 },
}
export const LIMIT = 0.8
/** @param {string} key @param {boolean} creased */
export function readField(key, creased) {
  const field = RECEIPT.fields.find((item) => item.key === key) ?? RECEIPT.fields[0]
  const { reads, sure } = key === 'total' && creased ? RECEIPT.creased : field
  const sum = RECEIPT.lines.reduce((total, line) => total + line.price, 0)
  const adds = key !== 'total' || Number(reads) === sum
  return { ...field, reads, sure, sum, adds, person: sure < LIMIT || !adds }
}

// ---------------------------------------------------------------------------
// VisionInspect: a metal plate of 16 by 9 spots with one scratch, lit from the
// left. The numbers are how bright each spot looks, from 0 to 1.

export const PLATE = { wide: 16, high: 9, scratch: [[5, 5], [6, 5], [7, 4], [8, 4], [9, 3]], dark: 0.45, drop: 0.12 }
/** @param {number} slant how uneven the light is, from 0 to 1 */
export function plate(slant) {
  const next = sequence(21)
  return Array.from({ length: PLATE.high }, (_, y) =>
    Array.from({ length: PLATE.wide }, (_, x) => {
      const light = 0.82 - slant * 0.55 * (x / (PLATE.wide - 1))
      const scratched = PLATE.scratch.some(([sx, sy]) => sx === x && sy === y)
      return Math.max(0, (scratched ? light * 0.6 : light) + (next() - 0.5) * 0.04)
    }),
  )
}
/**
 * @param {number} slant
 * @param {number} way 1: a spot darker than a fixed limit is a defect. 2: a spot darker than its neighbours is.
 */
export function inspect(slant, way) {
  const spots = plate(slant)
  const around = (/** @type {number} */ x, /** @type {number} */ y) => {
    const near = []
    for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) if ((dx !== 0 || dy !== 0) && spots[y + dy]?.[x + dx] !== undefined) near.push(spots[y + dy][x + dx])
    return near.sort((a, b) => a - b)[Math.floor(near.length / 2)]
  }
  const marked = spots.map((row, y) => row.map((value, x) => (way === 1 ? value < PLATE.dark + 0.07 : around(x, y) - value > PLATE.drop)))
  const isScratch = (/** @type {number} */ x, /** @type {number} */ y) => PLATE.scratch.some(([sx, sy]) => sx === x && sy === y)
  let [found, false_] = [0, 0]
  marked.forEach((row, y) => row.forEach((mark, x) => { if (mark) isScratch(x, y) ? (found += 1) : (false_ += 1) }))
  return { spots, marked, found, missed: PLATE.scratch.length - found, alarms: false_ }
}

// ---------------------------------------------------------------------------
// LinguaBridge: three things a customer may want, and the words each one was
// taught with. It counts how much of a sentence it knows, and for what.

export const WANTS = [
  { name: 'pay', asks: 'pay', english: ['pay', 'want', 'bill'], kinyarwanda: ['ndashaka', 'kwishyura'] },
  { name: 'see what they owe', asks: 'see what you owe', english: ['how', 'much', 'owe', 'bill'], kinyarwanda: ['angahe', 'ngomba', 'kwishyura'] },
  { name: 'get help from a person', asks: 'talk to a person', english: ['help', 'talk', 'person'], kinyarwanda: ['mfasha', 'umuntu', 'kuvugana'] },
]
export const SAID = ['I want to pay my bill', 'Ndashaka kwishyura', 'Ndashaka kwishyura bill yanjye', 'Ngomba kwishyura angahe?']
/** @param {number} sentence from 1 @param {boolean} both whether it was taught in Kinyarwanda as well */
export function understand(sentence, both) {
  const words = SAID[sentence - 1].toLowerCase().split(/[^\p{L}]+/u).filter(Boolean)
  const scores = WANTS.map((want) => {
    const known = [...want.english, ...(both ? want.kinyarwanda : [])]
    return { name: want.name, asks: want.asks, hits: words.filter((word) => known.includes(word)).length }
  }).sort((a, b) => b.hits - a.hits)
  const [first, second] = scores
  const state = first.hits === 0 ? 'lost' : first.hits === second.hits ? 'torn' : 'sure'
  return { words: words.map((word) => ({ word, known: WANTS.some((want) => want.english.includes(word) || (both && want.kinyarwanda.includes(word))) })), scores, state }
}

// ---------------------------------------------------------------------------
// What each exhibit says about its state: one place, so that the page without
// scripts and the page with them speak with one voice.

const count = (/** @type {number} */ value, /** @type {string} */ one, many = `${one}s`) => `${value} ${value === 1 ? one : many}`

/** @param {1 | 2 | 3} cause @param {number} way 1 join the dots, 2 leave the gap, 3 say why */
export function gapSays(cause, way) {
  const { seen, real } = highest(cause)
  if (way === 1) {
    if (cause === 1) return 'The line crosses the gap and happens to be right: the price moved very little. Nobody who reads this chart can know that it was a guess.'
    if (cause === 2) return 'The line shows a price for three weeks in which nobody could buy anything. It is the calmest part of the chart, and the worst part of the quarter.'
    return `The line says the highest price was ${seen}. It was ${real}. The three weeks that matter most are the three that look smoothest.`
  }
  if (way === 2) return 'The gap is honest, and it says nothing. A reader still has to ask whether the market was empty or the reporter was ill.'
  return [
    'Marked “nobody went”. A reader knows that the price is unknown and probably ordinary, and who to send next time.',
    'Marked “nothing on sale”. No price is the finding: the food was not there. An average over the quarter would have hidden it.',
    `Marked “report lost”. The highest price is given as “at least ${seen}”, and somebody is asked to find the report.`,
  ][cause - 1]
}

/** @param {number} anyway @param {boolean} apart */
export function effectSays(anyway, apart) {
  const { naive, difference } = effect(anyway, apart)
  if (apart) return `The sum still gives ${difference}, and I would not use it. The two groups were already moving apart before anything began, so one cannot show what would have happened to the other. The workbench says so before it shows a number.`
  if (anyway === 0) return `Nothing changed without the programme, so all ${naive} points may be its own. This is the case everybody assumes, and the one that has to be shown.`
  if (difference === 0) return `Before and after says ${naive}. The other group gained ${anyway} without any programme. What is left is nothing at all.`
  return `Before and after says ${naive}. The other group gained ${anyway} without any programme, so ${difference} ${difference === 1 ? 'is' : 'are'} left. ${difference < naive / 2 ? 'More than half of the success would have come by itself.' : 'The rest would have come by itself.'}`
}

/** @param {number} parts */
export function forecastSays(parts) {
  const { learned, later, simple } = forecast(parts)
  const good = (/** @type {number} */ value) => value.toFixed(1)
  const opening = `On the weeks it learned from, it misses by ${good(learned)} on average. On the weeks that came later, by ${later > 99 ? 'more than 99' : good(later)}.`
  if (later < simple) return `${opening} Saying “the same as last week” misses by ${good(simple)}, so this model earns its place. ${parts >= 4 ? 'One step cleverer, and it falls apart.' : ''}`.trim()
  return `${opening} Saying “the same as last week” misses by ${good(simple)}. ${parts <= 3 ? 'It is too simple to follow the season.' : 'It has learned the past by heart, chance included, and that is worth less than nothing.'}`
}

/** @param {number} bar */
export function answersSays(bar) {
  const { given, wrong, silent, kept } = answers(bar)
  if (given === 0) return 'It answers nothing. Nobody was misled, and nobody was helped.'
  const start = `It answers ${given} of ${ANSWERS.length} questions, and ${wrong === 0 ? 'every answer is right' : `${count(wrong, 'answer')} ${wrong === 1 ? 'is' : 'are'} wrong`}.`
  if (wrong === 0) return `${start} The price: it stays silent ${silent} times, and ${count(kept, 'time')} it would have been right.`
  return `${start} ${silent === 0 ? 'It never says “I do not know”, which is how you recognise it.' : `It stays silent ${count(silent, 'time')}. Whether that is enough depends on what a wrong answer costs, and that is not a question for the machine.`}`
}

/** @param {string} key @param {boolean} creased */
export function fieldSays(key, creased) {
  const field = readField(key, creased)
  const read = `It reads “${field.reads}” in the marked place and is ${Math.round(field.sure * 100)}% sure.`
  if (!field.person) return key === 'total' ? `${read} The three lines above add up to ${field.sum} as well, so nobody has to look.` : `${read} That is enough, and the place is kept with the value.`
  return `${read} The three lines above add up to ${field.sum}. Two reasons to stop: it goes to a person, who sees this corner of the paper and types one number.`
}

/** @param {number} slant @param {number} way */
export function plateSays(slant, way) {
  const { found, missed, alarms } = inspect(slant, way)
  const scratch = missed === 0 ? 'finds the whole scratch' : `finds ${found} of the ${PLATE.scratch.length} spots of the scratch`
  if (way === 1) return alarms === 0 ? `The simple rule ${scratch} and nothing else. In this light there is no reason to build anything cleverer.` : `The simple rule ${scratch}, and it also stops the line for ${count(alarms, 'spot')} of good metal. It never saw defects. It saw dark.`
  return alarms === 0 ? `Comparing each spot with the ones around it ${scratch}${slant >= 0.7 ? ', and the shadow does not fool it' : ''}. It asks a better question, not a bigger model.` : `Comparing neighbours ${scratch}, with ${count(alarms, 'false alarm')}. A person looks at those.`
}

/** @param {number} sentence @param {boolean} both */
export function wordsSay(sentence, both) {
  const { words, scores, state } = understand(sentence, both)
  const known = words.filter((item) => item.known).length
  if (state === 'lost') return 'It knows none of these words, and the only honest answer is: “I did not understand. Could you say it another way?” Guessing would be worse.'
  if (state === 'torn') return `It knows ${known} of ${words.length} words, and they fit two wishes equally well. So it asks: “Do you want to ${scores[0].asks}, or to ${scores[1].asks}?”`
  return `It knows ${known} of ${words.length} words, and most of them point one way: this person wants to ${scores[0].name}.${sentence === 3 ? ' One sentence, two languages, as people here really speak.' : ''}`
}
