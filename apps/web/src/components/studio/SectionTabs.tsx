import Link from 'next/link'

import nav from './nav.module.css'

export type Tab = { label: string; href: string; current?: boolean }

/**
 * The second level of navigation (ADR-0020), under the header while the page
 * scrolls: either the parts of this page (#anchors; the enhancement layer
 * marks the one being read) or the pages of a room (the server marks the
 * open one). `here` names the page or room once its title has scrolled away.
 */
export function SectionTabs({ label, here, tabs }: { label: string; here?: { title: string; href: string }; tabs: Tab[] }) {
  if (tabs.length < 2) return null
  const anchors = tabs.every((tab) => tab.href.startsWith('#'))
  return (
    <nav className={nav.tabs} aria-label={label} data-surface="dark" data-tabs={anchors ? 'spy' : 'pages'}>
      <div className={nav.tabsInner}>
        {here ? (
          <p className={nav.tabsHere}>
            <a href={here.href}>{here.title}</a>
          </p>
        ) : null}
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
