'use client'

import { useRowLabel } from '@payloadcms/ui'

/** A folded stop: its number, its place, and whether it is on the short way. */
export function StopLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string; address?: string; short?: boolean }>()
  return (
    <span className="phq-row-title">
      <span>{(rowNumber ?? 0) + 1}</span>
      {data.title || data.address || 'Empty'}
      {data.short ? <span>on the short way</span> : null}
    </span>
  )
}
