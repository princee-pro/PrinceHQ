import { SEARCH_HREF } from '@/content/navigation'

import { SearchIcon } from './icons'
import styles from './palette.module.css'
import { VisuallyHidden } from './Section'

/**
 * The search palette (S1 section 3, DESIGN.md §5.2). Server markup only: a
 * closed <dialog> that nothing opens without the enhancement layer. The
 * layer opens it with Ctrl/Cmd+K or the header's Search link, loads
 * /search-index.json on first open and fills the listbox. The form always
 * submits to /ask?q=, so Enter with no result selected, or a failed index,
 * still reaches the full search.
 */
export function SearchPalette() {
  return (
    <dialog className={styles.palette} data-palette="" aria-label="Search the site" data-print="hide">
      <form className={styles.form} action={SEARCH_HREF} method="get" role="search">
        <SearchIcon className={styles.icon} />
        <label htmlFor="palette-input">
          <VisuallyHidden>Search the site</VisuallyHidden>
        </label>
        <input
          id="palette-input"
          className={styles.input}
          type="search"
          name="q"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search projects, writing and the record"
          role="combobox"
          aria-expanded="false"
          aria-controls="palette-results"
          aria-autocomplete="list"
          data-palette-input=""
        />
        <button type="button" className={styles.close} data-palette-close="" aria-label="Close search">
          Esc
        </button>
      </form>
      <div id="palette-results" className={styles.results} role="listbox" aria-label="Results" data-palette-results="" hidden />
      <p className={styles.status} role="status" data-palette-status="" />
      <p className={styles.foot}>
        <span>
          <kbd>↑</kbd> <kbd>↓</kbd> to move
        </span>
        <span>
          <kbd>Enter</kbd> to open
        </span>
        <a href={SEARCH_HREF} data-palette-fallback="">
          Search everything
        </a>
      </p>
    </dialog>
  )
}
