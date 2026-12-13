export const ledger = {
  title: 'PrinceHQ build ledger',
  phasesLabel: 'Baseline phases',
  decisions: 'Eleven decision records document the baseline.',
  phases: [
    {
      title: 'Phase Zero',
      tasks: 'P0-01 to P0-07',
      description: 'Established engineering governance, workspace rules and the pre-commit privacy guard.',
    },
    {
      title: 'Foundation',
      tasks: 'P1-01 and P1-02',
      description: 'Established the application foundation and the content inventory.',
    },
  ],
  workflow: {
    title: 'Review and merge workflow',
    team: 'The owner directs the work. Claude in chat serves as lead architect, Claude Code implements, and Codex reviews independently.',
    rule: 'Every change requires review by an agent other than its author before the owner merges it.',
    steps: ['Owner', 'Architect', 'Task file', 'Implementer', 'Reviewer', 'Owner merges'],
  },
  controls: [
    {
      title: 'Privacy guard',
      description: 'The guard blocks secrets, private folders and documents outside approved paths. An isolated 22-case harness tests the guard.',
    },
    {
      title: 'Application stack',
      description: 'The site uses Next.js 16 and Payload 3, with PostgreSQL for storage. Public pages render without JavaScript under a strict Content Security Policy.',
    },
  ],
}
