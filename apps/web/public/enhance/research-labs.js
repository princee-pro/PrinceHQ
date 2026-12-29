// @ts-check
/**
 * What a reader can try inside a research publication (ADR-0051). The sums
 * are in walk-model.js, which the server and the tests use too.
 */
import { on } from './core.js'
import { crowd, GRID, shade, walk } from './walk-model.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

const WALKERS = 40

/** @param {HTMLElement} lab @returns {Cleanup} */
function exploreGrid(lab) {
  /** @template {Element} T @param {string} name @param {new (...args: any[]) => T} type @returns {T} */
  const part = (name, type) => {
    const element = lab.querySelector(`[data-${name}]`)
    if (!(element instanceof type)) throw new Error(`explore-grid: ${name}`)
    return element
  }
  const inputs = { explore: part('explore', HTMLInputElement), expects: part('expects', HTMLInputElement), near: part('near-in', HTMLInputElement) }
  const outs = { explore: part('explore-out', HTMLElement), expects: part('expects-out', HTMLElement), near: part('near-out', HTMLElement) }
  const cells = [...part('cells', SVGGElement).children]
  const way = part('way', SVGPolylineElement)
  const near = part('near', SVGTextElement)
  const says = part('says', HTMLElement)
  let seed = 7
  let waiting = 0

  const settings = () => ({ explore: Number(inputs.explore.value) / 100, expects: Number(inputs.expects.value), near: Number(inputs.near.value), seed })
  const drawOne = () => {
    const now = settings()
    const one = walk(now)
    const most = Math.max(...one.visits)
    cells.forEach((cell, index) => cell.setAttribute('data-shade', String(shade(one.visits[index], most))))
    way.setAttribute('points', one.way.map((cell) => `${(cell % GRID.columns) * 64 + 32},${Math.floor(cell / GRID.columns) * 64 + 32}`).join(' '))
    near.textContent = `+${now.near}`
    outs.explore.textContent = `${inputs.explore.value} in 100`
    outs.expects.textContent = inputs.expects.value
    outs.near.textContent = inputs.near.value
  }
  const drawAll = () => {
    const all = crowd(settings(), WALKERS)
    says.textContent = `Of ${all.count} walkers with these settings, ${all.found === 0 ? 'none' : all.found} learned the way to the large reward. On average a walk earned ${all.earned.toFixed(1)} while learning.`
  }
  // One walker follows the finger; the forty wait until it rests.
  const moved = () => {
    drawOne()
    clearTimeout(waiting)
    waiting = window.setTimeout(drawAll, 180)
  }
  const stops = [...Object.values(inputs).map((input) => on(input, 'input', moved)), on(part('again', HTMLButtonElement), 'click', () => { seed += 1; drawOne() })]
  drawOne()
  return () => {
    clearTimeout(waiting)
    for (const stop of stops) stop()
  }
}

/** @type {Record<string, (lab: HTMLElement) => Cleanup>} */
export const RESEARCH_LABS = { 'explore-grid': exploreGrid }
