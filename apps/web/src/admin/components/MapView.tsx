import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

import { loadGlobals, loadRecords } from '@/admin/content'
import { count, type Leaf, only, type Show, siteTree } from '@/admin/site-tree'
import { plural } from '@/content/format'

import { Icon } from './Icon'
import { ownerOf, Shell, StateChip } from './Shell'

// "All pages" (ADR-0035): the site as a tree, from the header down to a page
// inside a project. One line per page: where a link to it stands, whether
// visitors can open it, and the way to its form and to the page itself.

const SHOWS: { value: Show; label: string }[] = [
  { value: 'all', label: 'Every page' },
  { value: 'open', label: 'What visitors can open' },
  { value: 'closed', label: 'What they cannot, or not yet' },
]

function Line({ leaf }: { leaf: Leaf }) {
  return (
    <span className="phq-tree__line">
      <span className="phq-tree__name">
        <Link href={leaf.edit} prefetch={false}>
          {leaf.title}
        </Link>
        {leaf.note ? <small>{leaf.note}</small> : null}
      </span>
      <span className="phq-tree__where">{leaf.where}</span>
      <StateChip state={leaf.state} visible={leaf.visible} />
      <span className="phq-tree__open">
        {leaf.href ? (
          <a href={leaf.href} target="_blank" rel="noopener">
            {leaf.href}
          </a>
        ) : leaf.preview ? (
          <a href={leaf.preview} target="_blank" rel="noopener">
            Preview
          </a>
        ) : null}
      </span>
    </span>
  )
}

function Leaves({ leaves, open }: { leaves: Leaf[]; open: boolean }) {
  return (
    <ul className="phq-tree">
      {leaves.map((leaf) => (
        <li key={leaf.key}>
          <Line leaf={leaf} />
          {leaf.below.length > 0 ? (
            <details open={open || undefined}>
              <summary>
                <Icon name="chevron" size={14} />
                {plural(leaf.below.length, 'page')}
                <span className="phq-visually-hidden"> below {leaf.title}</span>
              </summary>
              <Leaves leaves={leaf.below} open={open} />
            </details>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export async function MapView(view: AdminViewServerProps) {
  const user = ownerOf(view, '/admin/map')
  const asked = view.searchParams?.show
  const show = SHOWS.find(({ value }) => value === asked)?.value ?? 'all'
  const [entries, globals] = await Promise.all([loadRecords(view.payload, user), loadGlobals(view.payload, user)])
  const tree = siteTree(entries, globals)
  const sum = count(tree.flatMap(({ leaves }) => leaves))
  return (
    <Shell
      view={view}
      steps={[{ label: 'Site', url: '/admin/studio/site' }, { label: 'All pages' }]}
      title="All pages"
      lede={`${sum.open} pages visitors can open, of ${sum.all} there are.`}
      actions={
        <nav aria-label="Make something new" className="phq-new">
          <Link href="/admin/collections/pages/create" prefetch={false} className="phq-button">
            <Icon name="plus" size={14} />
            Page of your own
          </Link>
          <Link href="/admin/globals/navigation" prefetch={false} className="phq-button phq-button--quiet">
            Arrange the menu
          </Link>
        </nav>
      }
    >
      <nav aria-label="Show" className="phq-tree-shows">
        {SHOWS.map(({ value, label }) => (
          <Link key={value} href={value === 'all' ? '/admin/map' : `/admin/map?show=${value}`} prefetch={false} aria-current={value === show ? 'true' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {tree.map((branch) => {
        const leaves = only(branch.leaves, show)
        return leaves.length === 0 ? null : (
          <section key={branch.label} className="phq-section" aria-label={branch.label}>
            <h2>{branch.label}</h2>
            <p className="phq-lede">{branch.hint}</p>
            <Leaves leaves={leaves} open={show === 'closed'} />
          </section>
        )
      })}
    </Shell>
  )
}
