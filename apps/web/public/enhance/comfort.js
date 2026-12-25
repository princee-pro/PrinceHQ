// @ts-check
/**
 * Reading comfort (S7-D, ADR-0028): larger text, wider lines, stronger
 * contrast, no movement. The choice is kept in this browser and nowhere else.
 * comfort-first.js applies it before the first paint; this is the panel.
 */
import { all, find, on, root } from './core.js'

/** @typedef {import('./core.js').Cleanup} Cleanup */

const KEY = 'princehq-comfort'
/** Each setting, and the attribute the stylesheet reads. */
const NAMES = /** @type {const} */ (['text', 'lines', 'contrast'])

/** @param {FormData} form */
function apply(form) {
  /** @type {Record<string, string>} */
  const kept = {}
  for (const name of NAMES) {
    const value = String(form.get(name) ?? '')
    if (value) {
      root.dataset[name] = value
      kept[name] = value
    } else delete root.dataset[name]
  }
  const still = form.get('motion') === 'none'
  const was = 'still' in root.dataset
  if (still) {
    kept.motion = 'none'
    root.dataset.still = ''
    root.dataset.motion = 'off'
    root.dataset.effects = ''
  } else {
    delete root.dataset.still
    root.dataset.motion = root.dataset.ownMotion || 'off'
    root.dataset.effects = root.dataset.ownEffects ?? ''
  }
  try {
    if (Object.keys(kept).length > 0) window.localStorage.setItem(KEY, JSON.stringify(kept))
    else window.localStorage.removeItem(KEY)
  } catch {
    // It still applies to this page.
  }
  return still !== was
}

/** What the page shows now, as the panel's state. @param {HTMLFormElement} form */
function read(form) {
  /** @type {Record<string, string>} */
  const now = { motion: 'still' in root.dataset ? 'none' : '' }
  for (const name of NAMES) now[name] = root.dataset[name] ?? ''
  for (const input of form.querySelectorAll('input')) input.checked = now[input.name] === input.value
}

/** @param {() => void} restart starts the effects again, after movement was turned off or on */
export function comfort(restart) {
  const dialog = document.querySelector('dialog[data-comfort]')
  const form = dialog?.querySelector('form')
  if (!(dialog instanceof HTMLDialogElement) || !form) return
  /** @type {HTMLElement | null} */
  let from = null
  const open = (/** @type {HTMLElement | null} */ opener) => {
    from = opener
    read(form)
    if (!dialog.open) dialog.showModal()
  }
  const asked = () => {
    if (window.location.hash !== '#comfort') return
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    // Asked for from the search: that one steps aside.
    for (const other of document.querySelectorAll('dialog[open]')) if (other instanceof HTMLDialogElement) other.close()
    open(null)
  }
  const openers = find('button[data-comfort-open]', HTMLButtonElement)
  for (const button of openers) button.hidden = false
  asked()
  /** @type {Cleanup[]} */
  const cleanups = [
    ...openers.map((button) => on(button, 'click', () => open(button))),
    on(window, 'hashchange', asked),
    on(form, 'change', () => {
      if (apply(new FormData(form))) restart()
    }),
    on(form, 'reset', () => {
      // The browser puts the first choices back after this event.
      window.setTimeout(() => {
        if (apply(new FormData(form))) restart()
      })
    }),
    on(dialog, 'click', (event) => {
      if (event.target === dialog) dialog.close()
    }),
    on(dialog, 'close', () => from?.focus()),
  ]
  return all(cleanups)
}
