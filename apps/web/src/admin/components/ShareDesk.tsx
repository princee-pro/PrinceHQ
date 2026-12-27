'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'

import { saveShareAction } from '@/admin/shares-actions'
import { plural } from '@/content/format'
import { cardHref } from '@/content/share'
import { REMARKS, remarksOn, SENTENCE_MOST, type Share, TITLE_MOST } from '@/content/shares'

import { Icon } from './Icon'

// The desk of a shared link (ADR-0045). What a page says is read from the page
// itself, as a chat or a search engine would read it, so this never shows
// something that is not true. Beside it, three rough drawings of where a link
// ends up: they are drawings of the kind of place, not copies of a product.

type Page = { address: string; title: string; group: string }
type Said = { title: string; sentence: string | null }
type Props = { pages: Page[]; saved: Share[]; live: Share[]; /** Null before the site has its address. */ host: string | null; first: string | null }

async function readPage(address: string): Promise<Said | null> {
  try {
    const answer = await fetch(address, { credentials: 'omit', headers: { Accept: 'text/html' } })
    if (!answer.ok) return null
    const doc = new DOMParser().parseFromString(await answer.text(), 'text/html')
    const meta = (name: string) => doc.querySelector<HTMLMetaElement>(`meta[property="${name}"], meta[name="${name}"]`)?.content.trim() || null
    return { title: meta('og:title') ?? doc.title.replace(/ · [^·]+$/, ''), sentence: meta('og:description') ?? meta('description') }
  } catch {
    return null
  }
}

export function ShareDesk({ pages, saved, live, host, first }: Props) {
  const router = useRouter()
  const [busy, begin] = useTransition()
  const [current, setCurrent] = useState(pages.find(({ address }) => address === first)?.address ?? pages[0].address)
  const [find, setFind] = useState('')
  const [only, setOnly] = useState<'all' | 'own' | 'remarks'>('all')
  const [said, setSaid] = useState<Record<string, Said | null>>({})
  const [checking, setChecking] = useState<number | null>(null)
  const [draft, setDraft] = useState<Record<string, { title: string; sentence: string }>>({})
  const [message, setMessage] = useState<{ ok: boolean; says: string } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const ownOf = (address: string) => saved.find((share) => share.address === address)
  const page = pages.find(({ address }) => address === current) as Page
  const own = ownOf(current)
  const now = draft[current] ?? { title: own?.title ?? '', sentence: own?.sentence ?? '' }
  // What the page says without other words. A page that carries published words of his is read with them, so they are not shown as its own.
  const read = said[current]
  const published = live.find((share) => share.address === current)
  const itself: Said = { title: published?.title ? page.title : (read?.title ?? page.title), sentence: published?.sentence ? null : (read?.sentence ?? null) }
  const shown = { title: now.title.trim() || itself.title, sentence: now.sentence.trim() || itself.sentence }
  const changed = now.title.trim() !== (own?.title ?? '') || now.sentence.trim() !== (own?.sentence ?? '')
  const waits = JSON.stringify(own ?? null) !== JSON.stringify(published ?? null)

  useEffect(() => {
    if (current in said) return
    let there = true
    void readPage(current).then((answer) => {
      if (there) setSaid((before) => ({ ...before, [current]: answer }))
    })
    return () => {
      there = false
    }
  }, [current, said])

  const remarks = useMemo(() => {
    const titles = new Map<string, number>()
    for (const answer of Object.values(said)) if (answer) titles.set(answer.title, (titles.get(answer.title) ?? 0) + 1)
    return new Map(Object.entries(said).flatMap(([address, answer]) => (answer ? [[address, [...remarksOn(answer.title, answer.sentence).map((remark) => REMARKS[remark]), ...((titles.get(answer.title) ?? 0) > 1 ? ['Another page has the same title.'] : [])]] as const] : [])))
  }, [said])

  const checkAll = async () => {
    const left = pages.filter(({ address }) => !(address in said))
    let done = 0
    setChecking(0)
    const next = async (): Promise<void> => {
      const one = left.shift()
      if (!one) return
      const answer = await readPage(one.address)
      setSaid((before) => ({ ...before, [one.address]: answer }))
      setChecking((done += 1))
      return next()
    }
    await Promise.all(Array.from({ length: 4 }, next))
    setChecking(null)
    setOnly('remarks')
  }
  const save = (title: string, sentence: string) =>
    begin(async () => {
      const answer = await saveShareAction({ address: current, title, sentence })
      setMessage(answer)
      if (!answer.ok) return
      setDraft(Object.fromEntries(Object.entries(draft).filter(([address]) => address !== current)))
      router.refresh()
    })
  const open = (address: string) => {
    setCurrent(address)
    setMessage(null)
    window.setTimeout(() => heading.current?.focus({ preventScroll: true }), 0)
  }

  const looked = find.trim().toLowerCase()
  const listed = pages.filter(({ address, title }) => (looked === '' || `${title} ${address}`.toLowerCase().includes(looked)) && (only === 'all' || (only === 'own' ? Boolean(ownOf(address)) : (remarks.get(address)?.length ?? 0) > 0)))
  // About what he sees now, his unsaved words included. Before the page was read nothing is known.
  const noted = read === undefined ? [] : [...remarksOn(shown.title, shown.sentence).map((remark) => REMARKS[remark]), ...(remarks.get(current) ?? []).filter((remark) => remark.startsWith('Another'))]
  const domain = host ?? 'the address of your site'

  return (
    <div className="phq-shares">
      <nav aria-label="Pages" className="phq-shares__list">
        <label className="phq-field phq-field--find">
          <Icon name="search" size={16} />
          <input type="search" value={find} placeholder="Find a page" aria-label="Find a page" onChange={(event) => setFind(event.target.value)} />
        </label>
        <div className="phq-tabs" role="group" aria-label="Show">
          {([['all', `All ${pages.length}`], ['own', `Other words ${saved.length}`], ['remarks', 'With a remark']] as const).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={only === value} onClick={() => setOnly(value)}>
              {label}
            </button>
          ))}
        </div>
        {only === 'remarks' && Object.keys(said).length < pages.length ? (
          <button type="button" className="phq-button phq-button--quiet" disabled={checking !== null} onClick={() => void checkAll()}>
            {checking === null ? `Read all ${plural(pages.length, 'page')}` : `Reading, ${checking} so far…`}
          </button>
        ) : null}
        <ul>
          {listed.map((one) => (
            <li key={one.address}>
              <button type="button" aria-current={one.address === current || undefined} onClick={() => open(one.address)}>
                <span>{one.title}</span>
                <small>{ownOf(one.address) ? 'Other words' : one.address}</small>
              </button>
            </li>
          ))}
        </ul>
        {listed.length === 0 ? <p className="phq-quiet">{only === 'remarks' && Object.keys(said).length === pages.length ? 'No page has a remark.' : 'No page here.'}</p> : null}
      </nav>
      <section aria-labelledby="phq-share-title" className="phq-shares__desk">
        <header>
          <h2 id="phq-share-title" ref={heading} tabIndex={-1}>
            {page.title}
          </h2>
          <p className="phq-quiet">
            <a href={current} target="_blank" rel="noopener">
              {current}
            </a>
          </p>
        </header>
        <div className="phq-places">
          <figure>
            <figcaption>In a chat</figcaption>
            <div className="phq-place phq-place--chat">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={current} src={cardHref(current)} alt="Its card: the title, the sentence and the drawing of the page" width={1200} height={630} />
              <b>{shown.title}</b>
              {shown.sentence ? <span>{shown.sentence}</span> : null}
              <small>{domain}</small>
            </div>
          </figure>
          <figure>
            <figcaption>On a professional network</figcaption>
            <div className="phq-place phq-place--network">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={current} src={cardHref(current)} alt="" width={1200} height={630} />
              <b>{shown.title}</b>
              <small>{domain}</small>
            </div>
          </figure>
          <figure>
            <figcaption>In a list of search results</figcaption>
            <div className="phq-place phq-place--search">
              <small>{`${domain}${current === '/' ? '' : current.replaceAll('/', ' › ')}`}</small>
              <b>{page.title}</b>
              <span>{shown.sentence ?? 'Without a sentence, the search engine picks words from the page.'}</span>
            </div>
          </figure>
        </div>
        {noted.length > 0 ? (
          <ul className="phq-shares__remarks">
            {noted.map((remark) => (
              <li key={remark}>{remark}</li>
            ))}
          </ul>
        ) : null}
        <div className="phq-shares__fields">
          <label className="phq-many__words">
            <span>Another title for messages</span>
            <input type="text" value={now.title} maxLength={TITLE_MOST} placeholder={itself.title} onChange={(event) => setDraft({ ...draft, [current]: { ...now, title: event.target.value } })} />
          </label>
          <label>
            <span>Another sentence, also for search engines</span>
            <textarea rows={3} value={now.sentence} maxLength={SENTENCE_MOST} placeholder={itself.sentence ?? 'What waits for somebody who opens this link?'} onChange={(event) => setDraft({ ...draft, [current]: { ...now, sentence: event.target.value } })} />
          </label>
          <p className="phq-many__ways">
            <button type="button" className="phq-button" disabled={busy || !changed} onClick={() => save(now.title, now.sentence)}>
              {busy ? 'Saving…' : 'Save as a draft'}
            </button>
            {own ? (
              <button type="button" className="phq-text-button" disabled={busy} onClick={() => save('', '')}>
                Let the page speak for itself
              </button>
            ) : null}
            {waits ? (
              <Link className="phq-link" href="/admin/publishing#global:site-settings" prefetch={false}>
                Read and publish
              </Link>
            ) : null}
          </p>
          <p role="status" className="phq-message" data-failed={message && !message.ok ? '' : undefined}>
            {message?.says}
          </p>
          <p className="phq-quiet">{host ? 'A place that has shown this link before keeps its old picture for some days.' : 'Links can be shared once the site has its address. Until then this page is the place to prepare them.'} The picture carries your words once they are published.</p>
        </div>
      </section>
    </div>
  )
}
