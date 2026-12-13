// Fixed option lists shared by the collections (admin) and the public pages
// (labels). Plain data: no Payload or Next.js imports.

export type Option = { label: string; value: string }

export const PROJECT_TIERS: Option[] = [
  { label: 'Flagship', value: 'flagship' },
  { label: 'Standard', value: 'standard' },
  { label: 'Lab', value: 'lab' },
]

// Honest status (content model, principle 5): the site never upgrades it.
export const PROJECT_STATUSES: Option[] = [
  { label: 'Concept', value: 'concept' },
  { label: 'Prototype', value: 'prototype' },
  { label: 'Alpha', value: 'alpha' },
  { label: 'In use', value: 'in-use' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
  { label: 'Archived', value: 'archived' },
]

export const CREDENTIAL_KINDS: Option[] = [
  { label: 'Program', value: 'program' },
  { label: 'Course (part of a program)', value: 'course' },
  { label: 'Single credential', value: 'single' },
]

export const CREDENTIAL_STATUSES: Option[] = [
  { label: 'In progress', value: 'in-progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Expired', value: 'expired' },
]

export const EDUCATION_STATUSES: Option[] = [
  { label: 'In progress', value: 'in-progress' },
  { label: 'Coursework completed', value: 'coursework-completed' },
  { label: 'Graduated', value: 'graduated' },
  { label: 'Discontinued', value: 'discontinued' },
]

// The six umbrella disciplines (vision/03-stage-1-strategic-assessment.md §5).
export const DISCIPLINES: Option[] = [
  { label: 'AI systems and agentic AI', value: 'ai-systems' },
  { label: 'Machine learning and data science', value: 'ml-data-science' },
  { label: 'Data engineering and analytics', value: 'data-engineering' },
  { label: 'Software engineering and full-stack development', value: 'software-engineering' },
  { label: 'Systems architecture: distributed and cloud-native', value: 'systems-architecture' },
  { label: 'Research and emerging technology', value: 'research' },
]

export function labelFor(options: Option[], value: string | null | undefined): string {
  return options.find((option) => option.value === value)?.label ?? ''
}
