// Where a project stands, in words a visitor knows (ADR-0050). The owner may
// choose one in the Control Room; without a choice it follows from what the
// record already says, and never claims more than that.

import type { Option } from './options'

export const STAGES = [
  { value: 'public', label: 'Publicly available' },
  { value: 'candidate', label: 'Release candidate' },
  { value: 'local', label: 'Working locally' },
  { value: 'development', label: 'In development' },
  { value: 'research', label: 'Research in progress' },
  { value: 'proposed', label: 'Proposed design' },
] as const satisfies readonly Option[]

export type Stage = (typeof STAGES)[number]['value']
export const STAGE_WORDS = Object.fromEntries(STAGES.map(({ value, label }) => [value, label])) as Record<Stage, string>

export const isStage = (value: unknown): value is Stage => STAGES.some((stage) => stage.value === value)

type Said = { stage?: unknown; nature: string | null; standing: 'runs' | 'building' | 'design' }

export function stageOf({ stage, nature, standing }: Said): Stage {
  if (isStage(stage)) return stage
  if (standing === 'design' || nature === 'design-study') return 'proposed'
  if (nature === 'research') return 'research'
  return standing === 'runs' ? 'local' : 'development'
}
