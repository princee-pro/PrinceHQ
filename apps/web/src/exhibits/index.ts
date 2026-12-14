import 'server-only'

import type { ComponentType } from 'react'

import type { ExhibitProps } from './heading'
import { AxiisArchitecture } from './axiis-architecture/AxiisArchitecture'
import { AxiisConsole } from './axiis-console/AxiisConsole'
import { FxilPipeline } from './fxil-pipeline/FxilPipeline'
import { PrincehqLedger } from './princehq-ledger/PrincehqLedger'

const exhibits = new Map<string, ComponentType<ExhibitProps>>([
  ['axiis-console', AxiisConsole],
  ['axiis-architecture', AxiisArchitecture],
  ['fxil-pipeline', FxilPipeline],
  ['princehq-ledger', PrincehqLedger],
])

export type { ExhibitProps, HeadingLevel } from './heading'

export const EXHIBIT_KEYS: readonly string[] = [...exhibits.keys()]

export function getExhibit(key: string): ComponentType<ExhibitProps> | null {
  return exhibits.get(key) ?? null
}
