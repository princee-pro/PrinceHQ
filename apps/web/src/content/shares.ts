// What a page says when its link is sent to somebody (ADR-0045). A page speaks
// for itself; where he wants other words for a message than for the page, they
// are kept by its address. Pure.

export type Share = { address: string; title: string | null; sentence: string | null }

const text = (value: unknown, most: number): string | null => (typeof value === 'string' && value.trim() !== '' ? value.trim().replace(/\s+/g, ' ').slice(0, most) : null)

export const TITLE_MOST = 110
export const SENTENCE_MOST = 280

/** The rows as they are stored; one that says nothing is none, and the last one of an address counts. */
export function readShares(rows: unknown): Share[] {
  if (!Array.isArray(rows)) return []
  const byAddress = new Map<string, Share>()
  for (const row of rows as Record<string, unknown>[]) {
    const address = text(row?.address, 200)
    const share = address ? { address, title: text(row.title, TITLE_MOST), sentence: text(row.sentence, SENTENCE_MOST) } : null
    if (share && (share.title || share.sentence)) byAddress.set(share.address, share)
  }
  return [...byAddress.values()]
}

/** The list with other words for one page. Without words the page speaks for itself again. */
export function withShare(shares: readonly Share[], next: Share): Share[] {
  const others = shares.filter(({ address }) => address !== next.address)
  const [share] = readShares([next])
  return share ? [...others, share].sort((a, b) => a.address.localeCompare(b.address)) : others
}

/** What a chat, a network and a search engine leave out of a long text. Rough, and the same for all of them. */
export const ROOM = { title: 65, sentence: 155 } as const
export type Remark = 'no-sentence' | 'long-title' | 'long-sentence' | 'short-sentence'
export const REMARKS: Record<Remark, string> = {
  'no-sentence': 'It has no sentence of its own.',
  'long-title': 'The title is long. Some places cut it.',
  'long-sentence': 'The sentence is long. Its end may be cut.',
  'short-sentence': 'The sentence says little.',
}
export function remarksOn(title: string, sentence: string | null): Remark[] {
  return [
    ...(title.length > ROOM.title ? ['long-title' as const] : []),
    ...(!sentence ? ['no-sentence' as const] : sentence.length > ROOM.sentence + 45 ? ['long-sentence' as const] : sentence.length < 40 ? ['short-sentence' as const] : []),
  ]
}
