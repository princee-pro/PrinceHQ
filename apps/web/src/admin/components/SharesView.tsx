import type { AdminViewServerProps } from 'payload'

import { loadGlobals } from '@/admin/content'
import { NAV_ENTRIES } from '@/content/navigation'
import { SEARCH_GROUPS } from '@/content/search-groups'
import { pagesOf } from '@/content/share'
import { readShares } from '@/content/shares'
import { siteUrl } from '@/content/site-url'
import { listSearchIndex } from '@/server/public-data'

import { ownerOf, Shell } from './Shell'
import { ShareDesk } from './ShareDesk'

/** What each page shows when its link is sent to somebody (ADR-0045). */
export async function SharesView(view: AdminViewServerProps) {
  const user = ownerOf(view, '/admin/shares')
  const [index, globals] = await Promise.all([listSearchIndex(), loadGlobals(view.payload, user)])
  const settings = globals.find(({ global }) => global === 'site-settings')
  const [saved, live] = [readShares(settings?.latest.shares), readShares(settings?.live?.shares)]
  const groups = new Map<string, string>(SEARCH_GROUPS.map(({ key, label }) => [key, label]))
  // Shortcuts of the search name a page only when nothing else does.
  const pages = [{ url: '/', title: 'Homepage', group: 'pages' }, ...pagesOf([...index.filter(({ group }) => group !== 'actions'), ...index.filter(({ group }) => group === 'actions')])]
  const asked = view.searchParams?.page
  return (
    <Shell
      view={view}
      steps={[{ label: 'Site', url: '/admin/studio/site' }, { label: 'Shared links' }]}
      title="Shared links"
      lede="What somebody sees when you send a link to one of your pages. Each page says it by itself, and its picture is drawn from the page. Give a page other words only where a message needs them."
    >
      <ShareDesk
        pages={pages.map(({ url, title, group }) => ({ address: url, title, group: NAV_ENTRIES.some(({ href }) => href === url) || url === '/' ? 'Menu' : (groups.get(group) ?? '') }))}
        saved={saved}
        live={live}
        host={siteUrl()?.replace('https://', '') ?? null}
        first={typeof asked !== 'string' ? null : asked === '/home' ? '/' : asked}
      />
    </Shell>
  )
}
