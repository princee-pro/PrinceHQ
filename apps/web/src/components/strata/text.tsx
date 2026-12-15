import type { ReactNode } from 'react'

/** "Prince Gisubizo Mazimpaka" -> one word per line, the last in italic (the Atrium's h1). */
export function wordPerLine(name: string): ReactNode {
  const words = name.trim().split(/\s+/)
  return words.map((word, index) => {
    const last = index === words.length - 1
    return (
      <span key={`${index}-${word}`}>
        {last && words.length > 1 ? <em>{word}</em> : word}
        {last ? null : <br />}
        {last ? null : ' '}
      </span>
    )
  })
}

/** "Flagship galleries" -> "Flagship <em>galleries</em>": the drawings' display headings end in italic. */
export function lastWordItalic(text: string): ReactNode {
  const at = text.trim().lastIndexOf(' ')
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at + 1)}
      <em>{text.slice(at + 1)}</em>
    </>
  )
}

/** "Wing B · Cabinets" -> "B · Cabinets": the floor plan labels a room by its letter. */
export function roomLabel(label: string): string {
  return label.replace(/^(Wing|Room|Desk)\s+/, '')
}
