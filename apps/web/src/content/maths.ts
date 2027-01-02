import temml from 'temml'

// Formulas (ADR-0051): written in TeX, sent as MathML, which every current
// browser draws itself and a screen reader can read. No script and no style
// reaches the visitor. A formula that cannot be read is refused when it is
// saved, and shown as its own text if it ever gets through.

const drawn = (tex: string, displayMode: boolean): string => temml.renderToString(tex, { displayMode, throwOnError: true, strict: true, trust: false })

// The site allows no inline style. Temml writes a few; none of them changes what a formula says.
const plain = (mathml: string) => mathml.replace(/ style="[^"]*"/g, '')

export function toMathml(tex: string, displayMode = false): string | null {
  try {
    return plain(drawn(tex, displayMode))
  } catch {
    return null
  }
}

export function mathErrors(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') return 'Write the formula.'
  try {
    drawn(value, true)
    return null
  } catch (error) {
    return `This formula cannot be read: ${error instanceof Error ? error.message : 'unknown reason'}`
  }
}

/** A sentence with formulas between dollar signs, in pieces. A dollar sign that is money stands before a digit and has no partner on its line. */
export function mathPieces(text: string): { text: string; math: boolean }[] {
  return text
    .split(/(\$[^$\n]+\$)/)
    .filter((piece) => piece !== '')
    .map((piece) => (/^\$[^$]+\$$/.test(piece) ? { text: piece.slice(1, -1), math: true } : { text: piece, math: false }))
}
