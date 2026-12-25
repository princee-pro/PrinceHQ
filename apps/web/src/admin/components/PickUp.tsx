'use client'

import Link from 'next/link'

import { useRecent } from './use-index'

export type PickUpItem = { href: string; title: string; type: string; state: 'published' | 'changed' | 'draft'; visible: boolean; edited: string }
const WORD = { published: null, changed: 'Changes wait', draft: 'Draft' } as const

/** What he had open last. In a browser that remembers nothing yet: what was edited last. */
export function PickUp({ items, edited, most = 6 }: { items: PickUpItem[]; edited: string[]; most?: number }) {
  const shown = [...new Set([...useRecent(), ...edited])]
   .map((href) => items.find((item) => item.href === href)).filter((item): item is PickUpItem => item !== undefined).slice(0, most)
  return (
    <ul className="phq-rows">
      {shown.map((item) => (
        <li key={item.href}>
          <Link className="phq-rows__main" href={item.href} prefetch={false}>
            {item.title}
          </Link>
          <span className="phq-rows__type">{item.type}</span>
          {WORD[item.state] ? <span className="phq-state" data-state={item.state}>{WORD[item.state]}</span> : <span />}
          <span className="phq-rows__when">{item.edited}</span>
        </li>
      ))}
    </ul>
  )
}
