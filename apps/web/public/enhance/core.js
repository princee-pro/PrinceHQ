// @ts-check
/** Shared pieces of the enhancement layer: preferences, listeners, frames and lookups. */

/** @typedef {() => void} Cleanup */

export const root = document.documentElement
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
export const finePointer = matchMedia('(pointer: fine)')

/** @param {string} effect */
export function effectOn(effect) {
  if (reducedMotion.matches || root.dataset.motion === 'off') return false
  return (root.dataset.effects ?? '').split(/\s+/).includes(effect)
}

/**
 * @param {EventTarget} target
 * @param {string} type
 * @param {(event: Event) => void} handler
 * @param {AddEventListenerOptions} [options]
 * @returns {Cleanup}
 */
export function on(target, type, handler, options) {
  target.addEventListener(type, handler, options)
  return () => target.removeEventListener(type, handler, options)
}

/**
 * Runs `work` at most once per animation frame.
 * @param {() => void} work
 */
export function perFrame(work) {
  let frame = 0
  return {
    schedule() {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          work()
        })
      }
    },
    cancel() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

/** @param {(Cleanup | undefined)[]} cleanups @returns {Cleanup} */
export function all(cleanups) {
  return () => {
    for (const cleanup of cleanups) cleanup?.()
  }
}

/**
 * @template {Element} T
 * @param {string} selector
 * @param {new (...args: any[]) => T} type
 * @returns {T[]}
 */
export function find(selector, type) {
  /** @type {T[]} */
  const found = []
  for (const element of document.querySelectorAll(selector)) if (element instanceof type) found.push(element)
  return found
}
