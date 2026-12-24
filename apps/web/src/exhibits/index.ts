import 'server-only'

import type { ComponentType } from 'react'

import type { ExhibitProps } from './heading'
import { AxiisArchitecture } from './axiis-architecture/AxiisArchitecture'
import { AxiisConsole } from './axiis-console/AxiisConsole'
import { AxiisGenerations, AxiisModels, AxiisRequest } from './labs/axiis'
import { DhsDecomposition, DhsGate, DhsTiming, DhsWeights } from './labs/dhs'
import { FxilFills, FxilLedger, FxilOverfit } from './labs/fxil'
import { PrincehqReader, PrincehqScale, RealmallLastOne, RenzDesk } from './labs/projects'
import { FxilPipeline } from './fxil-pipeline/FxilPipeline'
import { PrincehqLedger } from './princehq-ledger/PrincehqLedger'

const exhibits = new Map<string, ComponentType<ExhibitProps>>([
  ['axiis-console', AxiisConsole],
  ['axiis-architecture', AxiisArchitecture],
  ['fxil-pipeline', FxilPipeline],
  ['princehq-ledger', PrincehqLedger],
  // ADR-0021: exhibits a visitor can work.
  ['axiis-request', AxiisRequest],
  ['axiis-models', AxiisModels],
  ['axiis-generations', AxiisGenerations],
  ['fxil-fills', FxilFills],
  ['fxil-overfit', FxilOverfit],
  ['fxil-ledger', FxilLedger],
  ['dhs-weights', DhsWeights],
  ['dhs-decomposition', DhsDecomposition],
  ['dhs-timing', DhsTiming],
  ['dhs-gate', DhsGate],
  ['realmall-last-one', RealmallLastOne],
  ['renz-desk', RenzDesk],
  ['princehq-reader', PrincehqReader],
  ['princehq-scale', PrincehqScale],
])

export type { ExhibitProps, HeadingLevel } from './heading'

export const EXHIBIT_KEYS: readonly string[] = [...exhibits.keys()]

export function getExhibit(key: string): ComponentType<ExhibitProps> | null {
  return exhibits.get(key) ?? null
}
