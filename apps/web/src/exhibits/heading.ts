// The heading level of an exhibit's title (P2-03 section 5). On its own, the
// title is an h2. Inside an interfaceStudy block, whose heading is already an
// h2, the title is an h3. Sub-headings sit one level below the title.
export type HeadingLevel = 2 | 3
export type ExhibitProps = { headingLevel?: HeadingLevel }

export function headings(level: HeadingLevel = 2) {
  return level === 3 ? ({ Title: 'h3', Sub: 'h4' } as const) : ({ Title: 'h2', Sub: 'h3' } as const)
}
