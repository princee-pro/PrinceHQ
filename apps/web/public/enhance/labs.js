// @ts-check
/** The exhibits a visitor can work (ADR-0020). Each one is a section with data-lab="name". */
import { all, find } from './core.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

/** @type {Record<string, (lab: HTMLElement) => Cleanup | undefined>} */
const LABS = {}

export function labs() {
  return all(
    find('[data-lab]', HTMLElement).map((lab) => {
      const start = LABS[lab.dataset.lab ?? '']
      const stop = start?.(lab)
      if (stop) lab.setAttribute('data-live', '')
      return () => {
        stop?.()
        lab.removeAttribute('data-live')
      }
    }),
  )
}
