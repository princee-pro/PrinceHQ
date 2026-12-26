// The Control Room's own line icons, 20 by 20, one stroke. Drawn for PrinceHQ.

const PATHS = {
  overview: 'M3.5 10.5 10 4l6.5 6.5M5.5 9v7h9V9M8.5 16v-4h3v4',
  work: 'M10 3 3.5 6.5 10 10l6.5-3.5L10 3ZM3.5 10 10 13.5 16.5 10M3.5 13.5 10 17l6.5-3.5',
  record: 'M5 3.5h10v13H5zM8 7h4M8 10h4M8 13h2',
  site: 'M3 4.5h14v11H3zM3 8h14M7.5 8v7.5',
  library: 'M3.5 4.5h13v11h-13zM3.5 13l3.5-3.5 3 3 2.5-2.5 4 4M13 7.6h.01',
  people: 'M3 5.5h14v9H3zM3.4 6l6.6 5 6.6-5',
  system: 'M10 3l6 2.3v4.2c0 3.6-2.5 6.3-6 7.5-3.5-1.2-6-3.9-6-7.5V5.3L10 3ZM7.6 9.9l1.7 1.7 3.2-3.4',
  search: 'M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM13 13l4 4',
  pin: 'M7.5 3.5h5l-.7 5 2.7 2.5h-9l2.7-2.5-.7-5ZM10 11v5.5',
  clock: 'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM10 6.5V10l2.5 1.5',
  plus: 'M10 4v12M4 10h12',
  panel: 'M3.5 4.5h13v11h-13zM8 4.5v11',
  leave: 'M8 4H4v12h4M8.5 10H16M13 7l3 3-3 3',
  out: 'M8 5H4.5v10.5H15V12M11 4.5h4.5V9M15.5 4.5 9 11',
  chevron: 'm8 5 5 5-5 5',
  close: 'M5 5l10 10M15 5 5 15',
  undo: 'M7.5 4.5 4 8l3.5 3.5M4 8h7.5a4 4 0 0 1 0 8H8',
  redo: 'M12.5 4.5 16 8l-3.5 3.5M16 8H8.5a4 4 0 0 0 0 8H12',
  up: 'M10 16V4.5M5 9.5l5-5 5 5',
  down: 'M10 4v11.5M5 10.5l5 5 5-5',
  copy: 'M7 7h9v9H7zM4 13V4h9',
  keep: 'M5.5 3.5h9v13L10 13l-4.5 3.5z',
  bin: 'M4 6h12M8 6V4h4v2M5.5 6l.7 10.5h7.6L14.5 6',
  check: 'M4 10.5 8 14.5 16 6',
} as const

export type IconName = keyof typeof PATHS
export const isIcon = (value: string): value is IconName => Object.hasOwn(PATHS, value)

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className="phq-icon" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  )
}
