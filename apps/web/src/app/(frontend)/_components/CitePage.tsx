import { Cite } from '@/components/blocks/Cite'
import { learningStyles } from '@/components/learning'

/** At the foot of a research page: how to refer to it (ADR-0024). */
export function CitePage({ author, year, title, path }: { author: string; year: number; title: string; path: string }) {
  return (
    <section className={learningStyles.band} data-surface="paper" aria-label="Cite this page">
      <div className={learningStyles.wrap}>
        <Cite author={author} year={year} title={title} version={null} kind="Research page" path={path} open />
      </div>
    </section>
  )
}
