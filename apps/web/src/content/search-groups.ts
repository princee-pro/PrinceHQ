// The kinds of thing a search can find (ADR-0020), in the order they are
// offered. Shared by the palette, the search page and the index.

export type SearchGroup = 'actions' | 'projects' | 'research' | 'experience' | 'education' | 'skills' | 'credentials' | 'writing' | 'decisions' | 'pages'

export const SEARCH_GROUPS: readonly { key: SearchGroup; label: string }[] = [
  { key: 'actions', label: 'Actions' },
  { key: 'projects', label: 'Projects' },
  { key: 'research', label: 'Research' },
  { key: 'experience', label: 'Experience' },
  { key: 'education', label: 'Education' },
  { key: 'skills', label: 'Skills' },
  { key: 'credentials', label: 'Credentials' },
  { key: 'writing', label: 'Writing' },
  { key: 'pages', label: 'Pages' },
  { key: 'decisions', label: 'Decisions' },
]

export const isSearchGroup = (value: unknown): value is SearchGroup => SEARCH_GROUPS.some((group) => group.key === value)

/**
 * What a visitor may type, and what this site calls it. General words only:
 * the owner adds his own in the Control Room, and every record can carry
 * search words of its own.
 */
export const COMMON_MEANINGS: readonly [string, string][] = [
  ['resume', 'cv'],
  ['résumé', 'cv'],
  ['curriculum', 'cv'],
  ['job', 'experience'],
  ['jobs', 'experience'],
  ['work', 'experience, projects'],
  ['career', 'experience'],
  ['employment', 'experience'],
  ['employer', 'experience'],
  ['company', 'experience'],
  ['history', 'experience'],
  ['certificate', 'credentials'],
  ['certificates', 'credentials'],
  ['certification', 'credentials'],
  ['certifications', 'credentials'],
  ['diploma', 'education'],
  ['degree', 'education'],
  ['university', 'education'],
  ['school', 'education'],
  ['schools', 'education'],
  ['study', 'education, research'],
  ['studies', 'education, research'],
  ['course', 'credentials, education'],
  ['courses', 'credentials, education'],
  ['ml', 'machine learning'],
  ['ai', 'ai, machine learning, agents, llms'],
  ['artificial', 'ai'],
  ['llm', 'llms'],
  ['gpt', 'llms'],
  ['agent', 'agents'],
  ['agentic', 'agents'],
  ['stats', 'statistics'],
  ['statistical', 'statistics'],
  ['db', 'databases, sql'],
  ['database', 'databases, sql'],
  ['postgres', 'postgresql'],
  ['js', 'javascript'],
  ['ts', 'typescript'],
  ['k8s', 'kubernetes'],
  ['frontend', 'react, html5, front-end'],
  ['backend', 'node.js, django, flask, back-end'],
  ['fullstack', 'full stack, full-stack'],
  ['devops', 'docker, kubernetes, cloud'],
  ['chart', 'data visualization'],
  ['charts', 'data visualization'],
  ['forex', 'fx'],
  ['trading', 'fx'],
  ['email', 'contact'],
  ['hire', 'contact, cv'],
  ['message', 'contact'],
  ['write', 'contact'],
  ['call', 'contact'],
  ['phone', 'contact'],
  ['skill', 'skills'],
  ['technologies', 'skills'],
  ['tools', 'skills'],
  ['blog', 'writing'],
  ['articles', 'writing'],
  ['essay', 'writing'],
  ['bio', 'about'],
  ['who', 'about'],
  ['architecture', 'software architecture, decisions'],
]
