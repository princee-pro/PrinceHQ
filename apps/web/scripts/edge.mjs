// Headless Microsoft Edge through the DevTools protocol, over the WebSocket
// built into Node. Shared by scripts/screenshots.ts and
// scripts/overflow-check.mjs (P2-04); plain JavaScript, like check-env.mjs,
// so `node` runs it without a loader.

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

export const EDGE_CANDIDATES = [
  process.env.EDGE_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter((path) => Boolean(path))

/** @param {number} ms */
export const pause = (ms) => new Promise((done) => setTimeout(done, ms))

/** A minimal DevTools-protocol client: commands, and one-shot waits for events. */
export class Cdp {
  /** @param {WebSocket} socket */
  constructor(socket) {
    this.socket = socket
    this.nextId = 0
    /** @type {Map<number, { resolve: (value: Record<string, unknown>) => void, reject: (error: Error) => void }>} */
    this.pending = new Map()
    /** @type {Map<string, Array<() => void>>} */
    this.waiters = new Map()
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data))
      if (message.id !== undefined) {
        const entry = this.pending.get(message.id)
        this.pending.delete(message.id)
        if (message.error) entry?.reject(new Error(message.error.message))
        else entry?.resolve(message.result ?? {})
      } else if (message.method) {
        for (const wake of this.waiters.get(message.method) ?? []) wake()
        this.waiters.delete(message.method)
      }
    })
  }

  /**
   * @param {string} url
   * @returns {Promise<Cdp>}
   */
  static connect(url) {
    return new Promise((resolveConnection, reject) => {
      const socket = new WebSocket(url)
      socket.addEventListener('open', () => resolveConnection(new Cdp(socket)), { once: true })
      socket.addEventListener('error', () => reject(new Error('could not connect to Edge')), { once: true })
    })
  }

  /**
   * @param {string} method
   * @param {Record<string, unknown>} [params]
   * @returns {Promise<Record<string, unknown>>}
   */
  send(method, params = {}) {
    const id = ++this.nextId
    return new Promise((resolveCall, reject) => {
      this.pending.set(id, { resolve: resolveCall, reject })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  /**
   * @param {string} event
   * @param {number} [timeoutMs]
   * @returns {Promise<void>}
   */
  next(event, timeoutMs = 60_000) {
    return new Promise((resolveEvent, reject) => {
      const timer = setTimeout(() => reject(new Error(`timed out waiting for ${event}`)), timeoutMs)
      const list = this.waiters.get(event) ?? []
      list.push(() => {
        clearTimeout(timer)
        resolveEvent()
      })
      this.waiters.set(event, list)
    })
  }

  close() {
    this.socket.close()
  }
}

/**
 * Starts headless Edge with a throwaway profile and connects to its page.
 * @param {string} profileDir
 * @param {number} port the DevTools port
 * @returns {Promise<{ edge: import('node:child_process').ChildProcess, cdp: Cdp }>}
 */
export async function startEdge(profileDir, port) {
  const edgePath = EDGE_CANDIDATES.find((path) => existsSync(path))
  if (!edgePath) throw new Error('Microsoft Edge was not found: set EDGE_PATH')
  const edge = spawn(
    edgePath,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      /** @type {Array<{ type: string, webSocketDebuggerUrl: string }>} */
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      const page = targets.find((target) => target.type === 'page')
      if (page) return { edge, cdp: await Cdp.connect(page.webSocketDebuggerUrl) }
    } catch {
      // Edge is still starting.
    }
    await pause(250)
  }
  edge.kill()
  throw new Error('Edge did not open its DevTools port')
}
