// How a skill may be named in a text. Shared by the help of the Control Room
// (ADR-0029) and the tours of a skill (ADR-0042). Pure.

const plain = (value: string): string => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const escaped = (term: string): string => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Whether a text, already plain, names a term as a word of its own. */
export const said = (text: string, term: string): boolean => new RegExp(`(?<![\\p{L}\\p{N}])${escaped(plain(term))}(?![\\p{L}\\p{N}])`, 'u').test(text)
export { plain }

/** "Retrieval-augmented generation (RAG)" is also "RAG"; "HTML5 and CSS3" is also "HTML5" and "CSS3". Only a short form in brackets is another name. */
export function waysToSay(name: string, searchTerms: unknown = null): string[] {
  const inside = [...name.matchAll(/\(([^)]+)\)/g)].map(([, words]) => words).filter((words) => /^[A-Z0-9][\w-]*[A-Z0-9]$/.test(words))
  const bare = name.replace(/\s*\([^)]*\)/g, '').trim()
  const parts = bare.includes(' and ') ? bare.split(/\s+and\s+|,\s*/) : []
  const terms = typeof searchTerms === 'string' ? searchTerms.split(',') : []
  // A part of one short word says too little ("Data", "Go").
  return [...new Set([bare, ...inside, ...parts.filter((part) => part.length > 3 || /\d/.test(part)), ...terms].map((term) => term.trim()).filter((term) => term.length > 1))]
}
