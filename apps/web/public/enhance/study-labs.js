// @ts-check
/**
 * The exhibits of the design studies (S7-D), moved. Loaded by labs.js only on
 * a page that shows one. The numbers and the sentences come from
 * study-models.js, which the server uses too.
 */
import { all, on } from './core.js'
import { linePath } from './models.js'
import { answers, answersSays, cutLine, decide, EFFECT, effect, effectSays, fieldSays, forecast, forecastSays, gapSays, HAPPENED, inspect, joined, plateSays, PRICES, readField, RECEIPT, SALES, understand, wordsSay } from './study-models.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

/** @param {HTMLElement} lab @param {string} name @returns {Element} */
const one = (lab, name) => {
  const element = lab.querySelector(`[data-${name}]`)
  if (!element) throw new Error(`${lab.dataset.lab}: ${name}`)
  return element
}
/** @param {HTMLElement} lab @param {string} name */
const chosen = (lab, name) => Number(lab.querySelector(`input[name="${name}"]:checked`)?.getAttribute('value') ?? 1)
/** @param {HTMLElement} lab @param {string} selector */
const ticked = (lab, selector) => lab.querySelector(`${selector}:checked`) !== null
/** @param {Element} element @param {Record<string, string | number>} values */
const set = (element, values) => {
  for (const [name, value] of Object.entries(values)) element.setAttribute(name, String(value))
}
/** A mark that styles can read, there or not there. @param {Element} element @param {string} name @param {boolean} is */
const mark = (element, name, is) => (is ? element.setAttribute(name, 'true') : element.removeAttribute(name))

/** An exhibit that is drawn again after every change of its controls. @param {HTMLElement} lab @param {() => string} draw */
function drawn(lab, draw) {
  const says = one(lab, 'says')
  const again = () => {
    const sentence = draw()
    // The same sentence is not announced twice.
    if (says.textContent !== sentence) says.textContent = sentence
  }
  again()
  return all([on(lab, 'input', again), on(lab, 'change', again)])
}
/** The value of the exhibit's one slider. @param {HTMLElement} lab */
const slider = (lab) => Number(/** @type {HTMLInputElement} */ (one(lab, 'in')).value)

/** @type {Record<string, (lab: HTMLElement) => Cleanup>} */
export const STUDY_LABS = {
  'marketpulse-gap': (lab) => {
    const x = (/** @type {number} */ week) => 40 + week * 51
    const y = (/** @type {number} */ price) => 270 - (price - 350) * 0.42
    one(lab, 'joined').setAttribute('d', linePath([Number(PRICES.reported[PRICES.from - 1]), ...joined(), Number(PRICES.reported[PRICES.to])], { x: (index) => x(PRICES.from - 1 + index), y }))
    return drawn(lab, () => {
      const cause = /** @type {1 | 2 | 3} */ (chosen(lab, 'mp-cause'))
      const way = chosen(lab, 'mp-way')
      one(lab, 'joined').setAttribute('visibility', way === 1 ? 'visible' : 'hidden')
      for (const dot of one(lab, 'real').children) {
        const price = HAPPENED[cause].real[Number(dot.getAttribute('data-week'))]
        set(dot, { cy: y(price ?? 350), visibility: price === null ? 'hidden' : 'visible' })
      }
      one(lab, 'why').textContent = way === 3 ? ['nobody went', 'nothing on sale', 'report lost'][cause - 1] : way === 2 ? 'not reported' : ''
      return gapSays(cause, way)
    })
  },
  'impactlab-anyway': (lab) => {
    const y = (/** @type {number} */ value) => 270 - (value - 30) * 8.5
    return drawn(lab, () => {
      const anyway = slider(lab)
      const apart = ticked(lab, '[data-apart]')
      const { expected } = effect(anyway, apart)
      one(lab, 'out').textContent = String(anyway)
      one(lab, 'other').setAttribute('d', apart ? `M20 ${y(EFFECT.other - 7)}L130 ${y(EFFECT.other)}L470 ${y(EFFECT.other + anyway)}` : `M130 ${y(EFFECT.other)}L470 ${y(EFFECT.other + anyway)}`)
      one(lab, 'expected').setAttribute('d', `M130 ${y(EFFECT.before)}L470 ${y(expected)}`)
      set(one(lab, 'left'), { d: `M484 ${y(expected)}V${y(EFFECT.after)}`, 'stroke-dasharray': apart ? '2 6' : 'none' })
      one(lab, 'other-name').setAttribute('y', String(y(EFFECT.other + anyway) + 18))
      return effectSays(anyway, apart)
    })
  },
  'retailsignal-clever': (lab) => {
    const x = (/** @type {number} */ week) => 30 + (week / (SALES.learned + SALES.later - 1)) * 580
    const y = (/** @type {number} */ value) => 270 - (value - 30) * 3.6
    return drawn(lab, () => {
      const parts = slider(lab)
      one(lab, 'out').textContent = String(parts)
      one(lab, 'line').setAttribute('d', cutLine(forecast(parts).model, { x, y, top: 10, bottom: 290 }))
      return forecastSays(parts)
    })
  },
  'flowdesk-message': (lab) =>
    drawn(lab, () => {
      const stops = chosen(lab, 'fd-stops')
      const now = decide(stops, ticked(lab, 'input[name="fd-together"]'))
      mark(one(lab, 'saved'), 'data-on', now.saved)
      lab.querySelectorAll('[data-sent]').forEach((lamp, index) => mark(lamp, 'data-on', now.sent > index))
      set(one(lab, 'stop'), { d: `M${[0, 0, 150, 320, 476][stops]} 20V200`, visibility: stops === 1 ? 'hidden' : 'visible' })
      return now.says
    }),
  'veritylab-silence': (lab) =>
    drawn(lab, () => {
      const bar = slider(lab) / 100
      const now = answers(bar)
      one(lab, 'out').textContent = String(Math.round(bar * 100))
      one(lab, 'bar').setAttribute('transform', `translate(${40 + bar * 560} 0)`)
      for (const dot of one(lab, 'dots').children) dot.setAttribute('opacity', Number(dot.getAttribute('data-sure')) >= bar ? '1' : '0.28')
      one(lab, 'tally').textContent = `${now.right} right, ${now.wrong} wrong, ${now.silent} silent`
      return answersSays(bar)
    }),
  'doculens-place': (lab) =>
    drawn(lab, () => {
      const { key } = RECEIPT.fields[chosen(lab, 'dl-field') - 1]
      const creased = ticked(lab, 'input[name="dl-creased"]')
      const [x, y, width, height] = readField(key, creased).box
      set(one(lab, 'box'), { x, y, width, height })
      one(lab, 'crease').setAttribute('visibility', creased ? 'visible' : 'hidden')
      return fieldSays(key, creased)
    }),
  'visioninspect-light': (lab) => {
    const spots = [...one(lab, 'plate').children]
    return drawn(lab, () => {
      const slant = slider(lab) / 100
      const way = chosen(lab, 'vi-way')
      const now = inspect(slant, way)
      const [bright, marked] = [now.spots.flat(), now.marked.flat()]
      spots.forEach((spot, index) => {
        spot.firstElementChild?.setAttribute('opacity', bright[index].toFixed(2))
        mark(spot, 'data-marked', marked[index])
      })
      one(lab, 'out').textContent = slant < 0.05 ? 'not at all' : slant < 0.6 ? 'a little' : 'almost as far as it goes'
      return plateSays(slant, way)
    })
  },
  'linguabridge-mixed': (lab) =>
    drawn(lab, () => {
      const sentence = chosen(lab, 'lb-said')
      const both = ticked(lab, 'input[name="lb-both"]')
      const now = understand(sentence, both)
      const line = one(lab, 'words')
      line.setAttribute('lang', sentence === 1 ? 'en' : 'rw')
      line.replaceChildren(
        ...now.words.map(({ word, known }) => {
          const span = document.createElement('span')
          span.textContent = word
          mark(span, 'data-known', known)
          return span
        }),
      )
      for (const row of one(lab, 'wishes').children) {
        const hits = now.scores.find(({ name }) => name === row.getAttribute('data-wish'))?.hits ?? 0
        const value = row.querySelector('dd')
        if (value) value.textContent = `${hits} ${hits === 1 ? 'word' : 'words'}`
        mark(row, 'data-most', hits > 0 && hits === now.scores[0].hits)
      }
      return wordsSay(sentence, both)
    }),
}
