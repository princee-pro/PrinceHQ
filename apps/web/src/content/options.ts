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
  // P2-03 (owner form 2): a school attended without completing there.
  { label: 'Attended', value: 'attended' },
]

// P2-03: a skill is a capability; a tool is a technology or product. /about lists them apart.
export const SKILL_KINDS: Option[] = [
  { label: 'Skill', value: 'skill' },
  { label: 'Tool', value: 'tool' },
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

// P2-01: the museum. Where a project hangs.
export const GALLERIES: Option[] = [
  { label: 'Flagship gallery', value: 'flagship' },
  { label: 'Collections', value: 'collection' },
  { label: 'Laboratory', value: 'laboratory' },
]

// P2-04: the light a gallery hangs in (src/styles/tokens.css, [data-climate]).
export const CLIMATES: Option[] = [
  { label: 'Museum (basalt and lamp)', value: 'museum' },
  { label: 'AXIIS (violet and teal)', value: 'axiis' },
  { label: 'FXIL (green and ochre)', value: 'fxil' },
  { label: 'PrinceHQ (paper)', value: 'princehq' },
]

export const LAB_STATUSES: Option[] = [
  { label: 'Idea', value: 'idea' },
  { label: 'Experiment', value: 'experiment' },
  { label: 'Paused', value: 'paused' },
]

export const LINK_KINDS: Option[] = [
  { label: 'Repository', value: 'repository' },
  { label: 'Live', value: 'live' },
  { label: 'Documentation', value: 'documentation' },
]

export const ENGAGEMENT_TYPES: Option[] = [
  { label: 'Employment, full-time', value: 'employment-full-time' },
  { label: 'Employment, part-time', value: 'employment-part-time' },
  { label: 'Contract or freelance', value: 'contract-freelance' },
  { label: 'Internship', value: 'internship' },
  { label: 'Programme or simulation', value: 'programme-simulation' },
  { label: 'Self-directed project', value: 'self-directed' },
]

export const WORK_MODES: Option[] = [
  { label: 'Remote', value: 'remote' },
  { label: 'On-site', value: 'on-site' },
  { label: 'Hybrid', value: 'hybrid' },
]

export const PERIOD_PRECISIONS: Option[] = [
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
]

export const EDUCATION_LEVELS: Option[] = [
  { label: 'Secondary', value: 'secondary' },
  { label: 'Bachelor', value: 'bachelor' },
  { label: 'Other', value: 'other' },
]

export const STAGE_STATUSES: Option[] = [
  { label: 'Done', value: 'done' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'Planned', value: 'planned' },
  { label: 'Not authorised', value: 'not-authorised' },
]

export const EVIDENCE_KINDS: Option[] = [
  { label: 'Repository', value: 'repository' },
  { label: 'Document', value: 'document' },
  { label: 'Verification page', value: 'verification' },
  { label: 'Decision record', value: 'decision-record' },
]

export const INQUIRY_TYPES: Option[] = [
  { label: 'A collaboration', value: 'collaboration' },
  { label: 'A role or engagement', value: 'role' },
  { label: 'A question about the work', value: 'question' },
  { label: 'Something else', value: 'other' },
]

export const DECISION_STATUSES: Option[] = [
  { label: 'Proposed', value: 'proposed' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Superseded', value: 'superseded' },
]

export const PROFILE_PLACEMENTS: Option[] = [
  { label: 'Header', value: 'header' },
  { label: 'Footer', value: 'footer' },
  { label: 'Correspondence', value: 'contact' },
]

export const LANGUAGE_LEVELS: Option[] = [
  { label: 'Native', value: 'native' },
  { label: 'Fluent', value: 'fluent' },
  { label: 'Professional working', value: 'professional' },
  { label: 'Conversational', value: 'conversational' },
  { label: 'Elementary', value: 'elementary' },
]

export const NOTE_KINDS: Option[] = [
  { label: 'Essay', value: 'essay' },
  { label: 'Note', value: 'note' },
]

export function labelFor(options: Option[], value: string | null | undefined): string {
  return options.find((option) => option.value === value)?.label ?? ''
}
