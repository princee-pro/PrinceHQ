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
  // ADR-0019. New values go last, so a schema change only adds to the enum.
  { label: 'In active development', value: 'in-development' },
  { label: 'At the design stage', value: 'design-stage' },
]

// ADR-0019: what a project is about. The library is filed by it.
export const PROJECT_CATEGORIES: Option[] = [
  { label: 'Data science and analytics', value: 'data-science' },
  { label: 'Software engineering', value: 'software-engineering' },
  { label: 'AI and machine learning', value: 'ai-ml' },
]

/** The same categories where space is short: menus, tabs and search filters (ADR-0020). */
export const PROJECT_CATEGORIES_SHORT: Option[] = [
  { label: 'Data & Analytics', value: 'data-science' },
  { label: 'Software', value: 'software-engineering' },
  { label: 'AI & ML', value: 'ai-ml' },
]

// ADR-0019: what kind of work a project is, so a design is never read as a finished system.
export const PROJECT_NATURES: Option[] = [
  { label: 'Independent engineering', value: 'independent-engineering' },
  { label: 'Independent research', value: 'research' },
  { label: 'Design study', value: 'design-study' },
  { label: 'Experiment', value: 'experiment' },
  { label: 'Educational project', value: 'educational' },
  { label: 'Initiative', value: 'initiative' },
]

export const DIAGRAM_BASES: Option[] = [
  { label: 'Drawn from the code', value: 'verified' },
  { label: 'Conceptual: a design, not a running system', value: 'conceptual' },
]

// ADR-0019: the five groups of the CV. A skill may belong to several and is stored once.
export const SKILL_GROUPS: Option[] = [
  { label: 'AI and machine learning', value: 'ai-ml' },
  { label: 'Data science and analytics', value: 'data-science' },
  { label: 'Software and full-stack engineering', value: 'software' },
  { label: 'Cloud, DevOps and engineering tools', value: 'cloud-devops' },
  { label: 'Databases, data engineering and APIs', value: 'data-engineering' },
]

/** The same groups in tabs. */
export const SKILL_GROUPS_SHORT: Option[] = [
  { label: 'AI & ML', value: 'ai-ml' },
  { label: 'Data & Analytics', value: 'data-science' },
  { label: 'Software', value: 'software' },
  { label: 'Cloud & DevOps', value: 'cloud-devops' },
  { label: 'Databases & APIs', value: 'data-engineering' },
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
  { label: 'Completed', value: 'completed' },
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
  // ADR-0019: the CV's own words. The combined value above is kept for older records.
  { label: 'Contract', value: 'contract' },
  { label: 'Freelance', value: 'freelance' },
  { label: 'Self-employed', value: 'self-employed' },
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
  { label: 'Diploma (TVET)', value: 'diploma' },
]

export const STAGE_STATUSES: Option[] = [
  { label: 'Done', value: 'done' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'Planned', value: 'planned' },
  { label: 'Not authorised', value: 'not-authorised' },
]

/** ADR-0021: how far one part of a system has got. The word is always written out. */
export const PART_STATES: Option[] = [
  { label: 'Works', value: 'works' },
  { label: 'In development', value: 'in-development' },
  { label: 'Experimental', value: 'experimental' },
  { label: 'Planned', value: 'planned' },
  { label: 'Ruled out', value: 'ruled-out' },
]

/** ADR-0021: a flagship's own colours, inside its own rooms only (DESIGN.md §2.4). */
export const PROJECT_IDENTITIES: Option[] = [
  { label: 'AXIIS: night violet', value: 'axiis' },
  { label: 'FXIL: olive and brass', value: 'fxil' },
]

/** ADR-0021: the drawing a room opens with. */
export const ROOM_DRAWINGS: Option[] = [
  { label: 'The project’s own drawing', value: 'project' },
  { label: 'Requests on their way through layers', value: 'requests' },
  { label: 'Two prices and the space between them', value: 'quotes' },
  { label: 'A chain of records', value: 'chain' },
  { label: 'Many tries, one best', value: 'tries' },
  { label: 'A field of answers', value: 'field' },
  { label: 'Two orders in time', value: 'orders' },
  { label: 'Decisions and what they turned down', value: 'fork' },
  { label: 'Ten lines of memory', value: 'memory' },
  { label: 'A line nothing crosses', value: 'boundary' },
  { label: 'One block, and three', value: 'parts' },
  { label: 'Two groups, two rounds', value: 'split' },
  { label: 'No drawing', value: 'none' },
  // New ones go last: they are enum values in the database.
  { label: 'Shelves with one empty place', value: 'shelf' },
  { label: 'Drafts of a page, one of them fixed', value: 'pages' },
  { label: 'Kilobytes, before and after', value: 'weight' },
  { label: 'The planned way, and the way taken', value: 'turns' },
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
  { label: 'Basic to intermediate', value: 'basic-intermediate' },
]

export const NOTE_KINDS: Option[] = [
  { label: 'Essay', value: 'essay' },
  { label: 'Note', value: 'note' },
]

export function labelFor(options: Option[], value: string | null | undefined): string {
  return options.find((option) => option.value === value)?.label ?? ''
}
