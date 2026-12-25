import { Cite } from '@/components/blocks/Cite'
import { learningStyles } from '@/components/learning'

/** At the foot of a research page or an article: how to refer to it (ADR-0024). */
export function CitePage({ kind = 'Research page', ...cited }: { kind?: string; author: string; year: number; title: string; path: string }) {
  return (
    <section className={learningStyles.band} data-surface="paper" aria-label="Cite this page">
      <div className={learningStyles.wrap}>
        <Cite {...cited} version={null} kind={kind} open />
      </div>
    </section>
  )
}
