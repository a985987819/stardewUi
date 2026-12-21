/// <reference types="node" />
import '@testing-library/jest-dom/vitest'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

describe('component demo frame styles', () => {
  it('keeps the card outer frame visible in the demo section', () => {
    const scss = readFileSync(resolve(process.cwd(), 'src/components/layout/ComponentDemo.module.scss'), 'utf8')

    expect(scss).not.toContain('overflow-hidden')
  })

  it('draws the square pixel frame on the card itself without an outer pseudo-ring', () => {
    const cardTsx = readFileSync(resolve(process.cwd(), 'src/components/ui/Card.tsx'), 'utf8')
    const cardScss = readFileSync(resolve(process.cwd(), 'src/components/ui/Card.module.scss'), 'utf8')

    expect(cardTsx).not.toContain('stardew-card__outline')
    expect(cardScss).not.toMatch(/^ {2}&::after\s*\{/m)
    expect(cardScss).toMatch(/border:\s*3px solid color-mix/)
    expect(cardScss).toContain('inset 0 0 0 15px var(--card-border-outer-glow)')
  })
})
