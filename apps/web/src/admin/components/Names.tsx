'use client'

import { type ReactNode, useEffect } from 'react'

import { nameControls } from '@/admin/name-controls'

/** Runs the names over what Payload has drawn, and over what appears later: a drawer, a new row, a chosen value. */
export function Names({ children }: { children?: ReactNode }) {
  useEffect(() => {
    let asked = 0
    const run = () => {
      asked = 0
      nameControls(document)
    }
    const later = () => {
      asked ||= window.requestAnimationFrame(run)
    }
    later()
    const observer = new MutationObserver(later)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(asked)
    }
  }, [])
  return children
}
