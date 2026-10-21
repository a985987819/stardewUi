/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

const scss = read('src/components/ui/Card.module.scss')
const tsx = read('src/components/ui/Card.tsx')

/**
 * Card's visual contract used to be split across two sources: the header's
 * left alignment was an inline `style` in JSX, and the body lighting layer was
 * positioned with Tailwind utilities (`pointer-events-none absolute inset-0`).
 *
 * Tailwind is configured against this repo's `src/**` for the docs site, so the
 * utilities never reached `dist/stardew-valley-ui.css`. Every consumer got an
 * inline, zero-size span instead of a full-bleed layer — the lighting existed
 * on the demo site and nowhere else. Both declarations live in the module now,
 * and these assertions are what keep them there.
 */
describe('card styles', () => {
  it('anchors the header to the left edge from the stylesheet, not from JSX', () => {
    expect(scss).toMatch(/_header\s*\{[\s\S]*?justify-content:\s*flex-start/)
    expect(tsx).not.toMatch(/justifyContent/)
  })

  it('sizes the body lighting layer in the module instead of with utility classes', () => {
    expect(scss).toMatch(
      /_body-overlay\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*pointer-events:\s*none/s,
    )
    expect(tsx).toContain("styles['stardew-card__body-overlay']")
    // A bare `className="..."` can only be a utility class: everything the
    // component owns travels through `styles[...]`.
    expect(tsx).not.toMatch(/className="[a-z]/)
  })
})
