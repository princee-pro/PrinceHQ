// @ts-check
/**
 * How a project changed (ADR-0046). The server draws every step and the whole
 * table; this file shows one step at a time, moves with the slider, the
 * buttons and the numbers of the table, and lets what came later wait. An
 * address that names a step opens on it.
 */
import { all, find, on } from './core.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

/** @param {HTMLElement} history @returns {Cleanup | undefined} */
function open(history) {
  const [moves, range, back, next, says] = ['moves', 'range', 'back', 'next', 'says'].map((name) => history.querySelector(`[data-history-${name}]`))
  const steps = [...history.querySelectorAll('[data-history-step]')].filter((step) => step instanceof HTMLElement)
  if (!(moves instanceof HTMLElement && range instanceof HTMLInputElement && back instanceof HTMLButtonElement && next instanceof HTMLButtonElement && says) || steps.length === 0) return

  /** @param {number} at @param {boolean} [aloud] */
  const show = (at, aloud = true) => {
    const now = Math.min(steps.length, Math.max(1, at))
    history.dataset.at = String(now)
    range.value = String(now)
    for (const [index, step] of steps.entries()) step.hidden = index + 1 !== now
    for (const cell of history.querySelectorAll('[data-step]')) {
      const place = Number(cell.getAttribute('data-step'))
      cell.toggleAttribute('data-now', place === now)
      cell.toggleAttribute('data-later', place > now)
    }
    const name = steps[now - 1].querySelector('h3')?.textContent?.trim() ?? ''
    range.setAttribute('aria-valuetext', name)
    back.disabled = now === 1
    next.disabled = now === steps.length
    if (aloud) says.textContent = `Step ${name}`
  }
  const at = () => Number(history.dataset.at)
  const asked = () => steps.findIndex(({ id }) => id !== '' && `#${id}` === window.location.hash) + 1

  moves.hidden = false
  const first = asked()
  show(first || steps.length, false)
  // The step was hidden when the browser looked for it.
  if (first) history.scrollIntoView({ block: 'start' })
  return all([
    on(range, 'input', () => show(Number(range.value))),
    on(back, 'click', () => show(at() - 1)),
    on(next, 'click', () => show(at() + 1)),
    ...[...history.querySelectorAll('thead a')].map((link, index) =>
      on(link, 'click', (event) => {
        event.preventDefault()
        show(index + 1)
      }),
    ),
    on(window, 'hashchange', () => {
      if (!asked()) return
      show(asked())
      history.scrollIntoView({ block: 'start' })
    }),
    () => {
      delete history.dataset.at
      moves.hidden = true
      for (const step of steps) step.hidden = false
    },
  ])
}

/** @returns {Cleanup} */
export function histories() {
  return all(find('[data-history]', HTMLElement).map(open))
}
