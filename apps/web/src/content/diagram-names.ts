// Technical diagrams a page can show (ADR-0050), by key. Each one is drawn
// from a project's own documents and says so. The components are in
// src/figures/diagrams.tsx; a test keeps the two lists equal.

export const DIAGRAMS = [
  { key: 'diagram-axiis-system', title: 'The parts of AXIIS and what passes between them' },
  { key: 'diagram-axiis-message', title: 'What happens to one message' },
  { key: 'diagram-fxil-path', title: 'The path of the data, with the state of each stage' },
  { key: 'diagram-fxil-split', title: 'How the data is divided before anything is tested' },
  { key: 'diagram-fxil-times', title: 'When a published figure may be used' },
] as const

export type DiagramKey = (typeof DIAGRAMS)[number]['key']
export const isDiagram = (key: unknown): key is DiagramKey => DIAGRAMS.some((diagram) => diagram.key === key)
export const diagramTitle = (key: DiagramKey): string => DIAGRAMS.find((diagram) => diagram.key === key)?.title ?? ''
