// How a part of a page stands on it (ADR-0040). The words of a part do not
// change with it, so a look can be tried and taken back at any time.

export const LOOKS = [
  { value: '', label: 'Beside its heading', says: 'The heading on the left, the part on the right.' },
  { value: 'across', label: 'Across the page', says: 'The heading above. Steps, layers and lists use the whole width.' },
  { value: 'apart', label: 'On its own ground', says: 'The background changes from edge to edge. For the one part that matters most.' },
  { value: 'apart across', label: 'Its own ground, across', says: 'Both. The strongest of the four.' },
] as const
export type Look = (typeof LOOKS)[number]['value']

export const readLook = (value: unknown): Look => LOOKS.find((look) => look.value === value)?.value ?? ''
