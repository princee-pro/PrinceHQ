'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import type { SavedView } from './many'
import { applyMany, type Choices, choicesFor, compareTwo, type Plan, planMany, type Refusal, saveViews, takeBack, type Written } from './many-store'

// The server actions of a change to many records (ADR-0044). Each hands the
// request headers to many-store.ts, which authenticates them before it reads
// or writes anything.

const start = async () => [await getPayload({ config }), await headers()] as const

export async function planManyAction(keys: unknown, change: unknown): Promise<Plan | Refusal> {
  return planMany(...(await start()), keys, change)
}
export async function applyManyAction(rows: unknown, change: unknown, operation: unknown, last: unknown): Promise<Written | Refusal> {
  const answer = await applyMany(...(await start()), rows, change, operation)
  if (answer.ok && last === true) revalidatePath('/admin', 'layout')
  return answer
}
export async function takeBackAction(operation: unknown): Promise<Written | Refusal> {
  const answer = await takeBack(...(await start()), operation)
  if (answer.ok) revalidatePath('/admin', 'layout')
  return answer
}
export async function choicesAction(): Promise<Choices | null> {
  return choicesFor(...(await start()))
}
export async function compareTwoAction(keys: unknown): ReturnType<typeof compareTwo> {
  return compareTwo(...(await start()), keys)
}
export async function keepViewAction(view: SavedView): ReturnType<typeof saveViews> {
  return saveViews(...(await start()), (views) => [...views.filter(({ id }) => id !== view?.id), view])
}
export async function dropViewAction(id: unknown): ReturnType<typeof saveViews> {
  return saveViews(...(await start()), (views) => views.filter((view) => view.id !== id))
}
