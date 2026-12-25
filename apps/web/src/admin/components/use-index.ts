'use client'

import { useSyncExternalStore } from 'react'

import type { ControlIndex } from '@/admin/index-shape'

// One copy of the index for the navigation, the search and the counts. It is
// read when the page is idle, and again when it is older than what asks for it.

type Store = { index: ControlIndex | null; status: 'waiting' | 'ready' | 'failed' }
const EMPTY: Store = { index: null, status: 'waiting' }
let store: Store = EMPTY
let readAt = 0
let running: Promise<void> | null = null
const listeners = new Set<() => void>()

export function refreshIndex(olderThan = 0): Promise<void> {
  if (running) return running
  if (store.status === 'ready' && Date.now() - readAt < olderThan) return Promise.resolve()
  running = fetch('/api/control/records', { credentials: 'same-origin', cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) throw new Error(String(response.status))
      store = { index: (await response.json()) as ControlIndex, status: 'ready' }
      readAt = Date.now()
    })
    .catch(() => {
      store = { index: store.index, status: 'failed' }
    })
    .finally(() => {
      running = null
      for (const listener of listeners) listener()
    })
  return running
}

export const useIndex = (): Store =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => store,
    () => EMPTY,
  )

/** The last records he opened, newest first. Kept in this browser only. */
const RECENT_KEY = 'phq-recent'
const RECENT_MOST = 12
const NONE: string[] = []
let recentText: string | null = null
let recent = NONE
const recentListeners = new Set<() => void>()

function readRecent(): string[] {
  try {
    const text = window.localStorage.getItem(RECENT_KEY)
    if (text === recentText) return recent
    const value: unknown = JSON.parse(text ?? '[]')
    recentText = text
    recent = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.startsWith('/admin/')) : NONE
  } catch {
    recent = NONE
  }
  return recent
}

export function noteRecent(pathname: string): void {
  if (!/^\/admin\/(?:collections\/[\w-]+\/\d+|globals\/[\w-]+)$/.test(pathname)) return
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify([pathname, ...readRecent().filter((item) => item !== pathname)].slice(0, RECENT_MOST)))
  } catch {
    // Without storage there is no list of recent pages. Nothing else depends on it.
  }
  for (const listener of recentListeners) listener()
}

export const useRecent = (): string[] =>
  useSyncExternalStore(
    (listener) => {
      recentListeners.add(listener)
      return () => recentListeners.delete(listener)
    },
    readRecent,
    () => NONE,
  )
