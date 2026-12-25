'use client'

import { openFinder } from './Finder'
import { Icon } from './Icon'

/** In the header of every page of the Control Room: the search, and the way to the site. */
export function HeaderActions() {
  return (
    <div className="phq-header-actions">
    <button type="button" className="phq-search-button" onClick={openFinder} aria-label="Search the Control Room" aria-keyshortcuts="Control+K Meta+K">
      <Icon name="search" size={16} />
      <span>Search</span>
      <kbd>Ctrl K</kbd>
    </button>
    <a className="phq-site-button" href="/" target="_blank" rel="noopener">
      <span>Open the site</span>
      <Icon name="out" size={16} />
    </a>
    </div>
  )
}
