/**
 * Facts for machines, as schema.org JSON-LD. A data block, not a script: no
 * browser runs it, so the content security policy has nothing to allow. `<`
 * is written as an escape, so no text can end the block.
 */
export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') }} />
}
