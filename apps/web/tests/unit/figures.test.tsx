import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ProjectFigure } from '@/components/projects/ProjectFigure'
import styles from '@/components/projects/projects.module.css'
import { FIGURE_PARTS, PROJECT_FIGURES } from '@/content/project-figures'

// The search shows a project's drawing as an image: /figures/<key>.svg, made
// from the same component. This test writes the files with UPDATE_FIGURES=1
// and otherwise checks that they still match the component.

const FOLDER = path.resolve(import.meta.dirname, '../../public/figures')
const LINE = 'fill="none" stroke="#ece8e1" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"'
const LOOK: Record<string, string> = {
  line: LINE,
  soft: `${LINE} stroke-opacity="0.42"`,
  dash: `${LINE} stroke-opacity="0.42" stroke-dasharray="4 5"`,
  dashInk: `${LINE} stroke-dasharray="4 5"`,
  mark: 'fill="none" stroke="#c9a46a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"',
  fill: 'fill="#c9a46a"',
  ink: 'fill="#ece8e1"',
  softFill: 'fill="#ece8e1" fill-opacity="0.22"',
}
/** A file of its own has no stylesheet, so every class becomes attributes (the values of tokens.css). */
function drawing(figure: (typeof PROJECT_FIGURES)[number]['value']): string {
  const looks = new Map(Object.entries(LOOK).map(([name, look]) => [styles[name], look]))
  const shapes = renderToStaticMarkup(<ProjectFigure figure={figure} bare />).replace(/class="([^"]+)"/g, (_, name: string) => looks.get(name) ?? '')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${shapes}</svg>\n`
}

describe('the drawings as files', () => {
  for (const { value } of PROJECT_FIGURES) {
    it(value, () => {
      const file = path.join(FOLDER, `${value}.svg`)
      const svg = drawing(value)
      expect(svg).not.toContain('class=')
      // Every part the page explains is in the drawing, and no other.
      const parts = [...new Set([...svg.matchAll(/data-part="(\d)"/g)].map((match) => Number(match[1])))].sort()
      expect(parts).toEqual(FIGURE_PARTS[value].map((_, index) => index + 1))
      if (process.env.UPDATE_FIGURES) {
        mkdirSync(FOLDER, { recursive: true })
        writeFileSync(file, svg)
      }
      expect(existsSync(file) && readFileSync(file, 'utf8') === svg, `${value}.svg is out of date: run UPDATE_FIGURES=1 pnpm exec vitest run tests/unit/figures.test.tsx`).toBe(true)
    })
  }
})
