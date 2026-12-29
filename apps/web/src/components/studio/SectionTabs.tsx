import Link from 'next/link'

import nav from './nav.module.css'

export type Tab = { label: string; href: string; current?: boolean }

/**
 * The second level of navigation (ADR-0020, ADR-0050), under the title of a
 * page: either the parts of this page (#anchors) or the pages that belong
 * together (the server marks the open one). It scrolls away with the title.
 */
export function SectionTabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  if (tabs.length < 2) return null
  const anchors = tabs.every((tab) => tab.href.startsWith('#'))
  return (
    <nav className={nav.tabs} aria-label={label} data-surface="dark" data-tabs="">
      <div className={nav.tabsInner}>
        <ul className={nav.tabList}>
          {tabs.map((tab) => (
            <li key={tab.href}>
              {anchors ? (
                <a className={nav.tab} href={tab.href}>
                  {tab.label}
                </a>
              ) : (
                <Link className={nav.tab} href={tab.href} aria-current={tab.current ? 'page' : undefined}>
                  {tab.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
