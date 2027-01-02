import { SEARCH_HREF } from '@/content/navigation'
import { SEARCH_GROUPS } from '@/content/search-groups'

import { SearchIcon } from './icons'
import styles from './palette.module.css'
import { VisuallyHidden } from './VisuallyHidden'

/**
 * The search (ADR-0020, ADR-0027). Server markup only: a closed <dialog> that
 * nothing opens without the enhancement layer (palette.js), which opens it
 * with Ctrl/Cmd+K, / or the header's Search link. It lists the site's pages
 * at once, from the menu that is already there, and adds everything published
 * when /search-index.json has been read. The form always submits to
 * /search?q=, so Enter with nothing selected, or an index that could not be
 * read, still reaches the full search.
 */
export function SearchPalette() {
  return (
    <dialog className={styles.palette} data-palette="" data-surface="white" aria-label="Search the site" data-print="hide">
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
          placeholder="Find a project, skill or page"
          role="combobox"
          aria-expanded="false"
          aria-controls="palette-results"
          aria-autocomplete="list"
          data-palette-input=""
        />
        <button type="button" className={styles.close} data-palette-close="" aria-label="Esc: close the search">
          Esc
        </button>
      </form>
      <div className={styles.filters} role="group" aria-label="Show only" data-palette-filters="" hidden>
        <button type="button" aria-pressed="true" data-filter="">
          Everything
        </button>
        {SEARCH_GROUPS.map((group) => (
          <button key={group.key} type="button" aria-pressed="false" data-filter={group.key} hidden>
            {group.label}
          </button>
        ))}
      </div>
      <div className={styles.body}>
        <div className={styles.side}>
          <div id="palette-results" className={styles.results} role="listbox" aria-label="Results" data-palette-results="" hidden />
          <div className={styles.empty} data-palette-empty="" hidden />
        </div>
        <aside className={styles.preview} data-palette-preview="" aria-label="About the chosen result" hidden />
      </div>
      <div className={styles.line}>
        <p className={styles.status} role="status" data-palette-status="" />
        <button type="button" data-palette-again="" hidden>
          Try again
        </button>
      </div>
      <p className={styles.foot}>
        <span className={styles.keys}>
          <kbd>↑</kbd>
          <kbd>↓</kbd> move
        </span>
        <span className={styles.keys}>
          <kbd>Enter</kbd> open
        </span>
        <span className={styles.keys}>
          <kbd>Alt</kbd>
          <kbd>→</kbd> next filter
        </span>
        <a href={SEARCH_HREF} data-palette-fallback="">
          Search on a full page
        </a>
      </p>
    </dialog>
  )
}
