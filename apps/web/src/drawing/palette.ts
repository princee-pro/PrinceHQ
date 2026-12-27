// The colours of the drawings (ADR-0049). A drawing is a file of its own, so
// it cannot read the page's tokens; it is made once for each ground it lies on.

export const GROUNDS = ['dark', 'light', 'navy', 'brass'] as const
export type Ground = (typeof GROUNDS)[number]

export type Material = 'stone' | 'paper' | 'brass' | 'ink' | 'sky' | 'deep'
/** The top, the side turned to the light, the side in shadow, and the edges. */
type Faces = readonly [top: string, front: string, side: string, edge: string]

export type Palette = Record<Material, Faces> & {
  /** An outline, its hidden edges, and the faint body behind it. */
  outline: string
  hidden: string
  ghost: string
  /** The floor, the shadow, and the engraved lines on a side. */
  floor: string
  shadow: string
  hatch: string
  /** A thread, a mark on paper, and the one thing to look at. */
  thread: string
  mark: string
  accent: string
}

const PAPER: Faces = ['#f3efe7', '#d3ccbe', '#a59c8b', '#ffffff']
const BRASS: Faces = ['#dcbb84', '#b28c51', '#765a30', '#f0d6a6']
const SKY: Faces = ['#8fd6ff', '#4d96d9', '#245a97', '#dff4ff']
const DEEP: Faces = ['#16243a', '#0f1a2b', '#0b1422', '#38506e']

const dark: Palette = {
  stone: ['#4a4e4a', '#343835', '#222523', '#7d8079'],
  paper: PAPER,
  brass: BRASS,
  ink: ['#0b0c0c', '#0b0c0c', '#0b0c0c', '#f0d6a6'],
  sky: SKY,
  deep: DEEP,
  outline: '#a7a297',
  hidden: '#5d605b',
  ghost: '#10121199',
  floor: '#ffffff09',
  shadow: '#00000057',
  hatch: '#0000004d',
  thread: '#a7a297',
  mark: '#6b655c',
  accent: '#dcbb84',
}

export const PALETTES: Record<Ground, Palette> = {
  dark,
  light: {
    ...dark,
    stone: ['#d3c8b2', '#b7aa90', '#918368', '#4a4335'],
    paper: ['#fffdf8', '#efe8da', '#d2c8b4', '#4a4335'],
    brass: ['#d6b277', '#b48d4e', '#7f6130', '#5b4420'],
    outline: '#37322a',
    hidden: '#8d836f',
    ghost: '#e6dfd0a8',
    floor: '#3c30180d',
    shadow: '#3c301833',
    hatch: '#32281442',
    thread: '#37322a',
    mark: '#8d836f',
    accent: '#8a6526',
  },
  navy: {
    ...dark,
    stone: ['#2a3f5a', '#1d2e45', '#132136', '#6f8bad'],
    outline: '#9db6d3',
    hidden: '#4a6280',
    ghost: '#0a111b9e',
    floor: '#96bef00d',
    hatch: '#00000047',
    thread: '#9db6d3',
  },
  brass: {
    ...dark,
    brass: ['#171816', '#171816', '#000000', '#171816'],
    outline: '#171816',
    hidden: '#6d5327',
    ghost: '#c9a46a00',
    floor: '#3c280829',
    shadow: '#3c280859',
    hatch: '#00000000',
    thread: '#171816',
    accent: '#171816',
  },
}
