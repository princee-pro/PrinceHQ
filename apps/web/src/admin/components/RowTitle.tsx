'use client'

import { useRowLabel } from '@payloadcms/ui'

import { rowTitle } from '@/admin/row-title'

/** The heading of a folded row: what it says, after what kind of part it is where kinds are mixed. */
export function RowTitle({ kind, quiet = false }: { kind: string; quiet?: boolean }) {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const title = rowTitle(data)
  return (
    <span className="phq-row-title">
      {title && quiet ? null : <span>{title ? kind : `${kind} ${(rowNumber ?? 0) + 1}, empty`}</span>}
      {title}
    </span>
  )
}
