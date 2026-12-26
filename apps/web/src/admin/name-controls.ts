// Names for the controls Payload's forms leave without one (S7-V, ADR-0030):
// a date, a list to choose from, a text with formatting, a handle, the dots
// that open a menu. A screen reader said "edit, blank" for them, and voice
// control could not call them. The words are the ones already on the screen.
// Pure DOM, so it is tested without a browser; Names.tsx runs it on what
// Payload draws, and again on what appears later.

const words = (node: Element | null | undefined): string =>
  (node?.textContent ?? '')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)

/** The nearest label on the screen: of the field, then of the field around it. */
export function labelOf(control: Element): string {
  for (let field = control.closest('.field-type'); field; field = field.parentElement?.closest('.field-type') ?? null) {
    const label = words(field.querySelector('.field-label, .array-field__title, .blocks-field__title'))
    if (label) return label
  }
  return ''
}

const rowOf = (control: Element): string => words(control.closest('.collapsible')?.querySelector('.phq-row-title, .row-label, .collapsible__header-wrap')) || 'this row'

const hasName = (control: Element): boolean => {
  if (control.getAttribute('aria-label')?.trim()) return true
  const by = control.getAttribute('aria-labelledby')
  if (by && by.split(/\s+/).some((id) => words(control.ownerDocument.getElementById(id)))) return true
  return Boolean((control as HTMLInputElement).labels && [...((control as HTMLInputElement).labels ?? [])].some((label) => words(label)))
}

const name = (control: Element, value: string) => {
  if (value && !hasName(control)) control.setAttribute('aria-label', value)
}

/** Gives every control under `root` a name, and takes away what makes a name wrong. Running it twice changes nothing. */
export function nameControls(root: ParentNode): void {
  const each = (selector: string, act: (element: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(selector).forEach(act)

  each('.rs__input, .react-datepicker__input-container input, .ContentEditable__root', (control) => name(control, labelOf(control)))
  each('.date-time-picker__clear-button', (button) => name(button, `Clear ${labelOf(button) || 'the date'}`))

  // The cross and the arrow of a list are reachable and were hidden from a screen reader at the same time.
  each('.clear-indicator[role="button"]', (button) => {
    button.removeAttribute('aria-hidden')
    name(button, `Clear ${labelOf(button)}`.trim())
  })
  // The arrow does what the field itself does, so it is only a picture.
  each('.dropdown-indicator[aria-hidden="true"]', (button) => button.setAttribute('tabindex', '-1'))
  // A chosen value can be moved, and has its own cross: a group with a button in it, not a button in a button.
  each('.rs__multi-value[role="button"]', (value) => {
    value.setAttribute('role', 'group')
    const said = words(value)
    name(value, said)
    const cross = value.querySelector('.rs__multi-value__remove')
    if (said && cross) cross.setAttribute('aria-label', `Remove ${said}`)
  })

  each('.collapsible__drag[role="button"]', (handle) => name(handle, `Move ${rowOf(handle)}`))
  each('.popup-button', (button) => {
    if (words(button)) return
    if (button.closest('.clipboard-action__popup')) name(button, `Copy or paste ${labelOf(button)}`.trim())
    else if (button.closest('.array-actions')) name(button, `Actions for ${rowOf(button)}`)
    else name(button, 'More actions')
  })

  // "Versions 13" is what is written on it.
  each('.doc-tab[aria-label]', (tab) => {
    if (words(tab)) tab.removeAttribute('aria-label')
  })
  each('ul.doc-tabs__tabs', (tabs) => {
    tabs.setAttribute('role', 'group')
    name(tabs, 'This record')
  })
  each('.tabs-field__tab-button', (tab) => {
    if (tab.classList.contains('tabs-field__tab-button--active')) tab.setAttribute('aria-current', 'true')
    else tab.removeAttribute('aria-current')
  })

  each('.checkbox-input input[type="checkbox"]', (box) => {
    const row = box.closest('tr')
    if (!row || hasName(box)) return
    name(box, row.closest('thead') ? 'Select every row on this page' : `Select ${words(row.querySelector('a')) || 'this row'}`)
  })
  each('.app-header__mobile-nav-toggler[tabindex="-1"]', (button) => button.removeAttribute('tabindex'))
}
