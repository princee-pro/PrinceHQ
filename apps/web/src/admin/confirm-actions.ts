'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { addSubject, type Answer, confirmSkills, reopen, saveMet } from './confirm-store'
import { acceptPrepared, askAgain, settlePrepared, takeWay } from './prepared-store'

// The server actions of the page "To confirm" (ADR-0039). Each hands the
// request headers to confirm-store.ts, which authenticates them before it
// reads or writes anything. Every change is a draft: it waits under Publishing.

async function run(work: (payload: Awaited<ReturnType<typeof getPayload>>, from: Headers) => Promise<Answer>): Promise<Answer> {
  const payload = await getPayload({ config })
  const answer = await work(payload, await headers())
  if (answer.ok) revalidatePath('/admin', 'layout')
  return answer
}

export async function confirmSkillsAction(key: unknown, skills: unknown): Promise<Answer> {
  return run((payload, from) => confirmSkills(payload, from, key, skills))
}

export async function reopenAction(key: unknown): Promise<Answer> {
  return run((payload, from) => reopen(payload, from, key))
}

export async function addSubjectAction(school: unknown, name: unknown): Promise<Answer> {
  return run((payload, from) => addSubject(payload, from, school, name))
}

export async function saveMetAction(rows: unknown): Promise<Answer> {
  return run((payload, from) => saveMet(payload, from, rows))
}

export async function acceptPreparedAction(ids: unknown): Promise<Answer> {
  return run((payload, from) => acceptPrepared(payload, from, ids))
}

export async function settlePreparedAction(ids: unknown): Promise<Answer> {
  return run((payload, from) => settlePrepared(payload, from, ids))
}

export async function takeWayAction(id: unknown, way: unknown): Promise<Answer> {
  return run((payload, from) => takeWay(payload, from, id, way))
}

export async function askAgainAction(): Promise<Answer> {
  return run((payload, from) => askAgain(payload, from))
}
