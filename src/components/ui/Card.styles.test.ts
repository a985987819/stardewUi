import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

const scss = read('src/components/ui/Card.module.scss')
const tsx = read('src/components/ui/Card.tsx')
const lab = read('public/card-color-lab.html')

/**
 * Card follows the pixel panel in the Stardew reference: hard 3px colour
 * bands, two-step pixel notches at every corner, and no soft outer glow. Its public theme
 * variables still carry the derived lighting roles for consumers that use
 * them directly or restyle the component.
 */
describe('card styles', () => {
  it('anchors the pixel header to the left edge from the module stylesheet', () => {
    expect(scss).toMatch(/_header\s*\{[\s\S]*?justify-content:\s*flex-start/)
    expect(scss).toMatch(/font-family:\s*var\(--font-pixel\)/)
    expect(tsx).not.toMatch(/justifyContent/)
  })

  it('draws two-step pixel notches on an isolated frame layer', () => {
    expect(scss).toContain('$card-corner-step: 3px;')
    expect(scss).toContain('$card-corner-span: $card-corner-step * 2;')
    expect(scss).toMatch(/border-radius:\s*0;/)
    expect(scss).toContain('border: 3px solid transparent;')
    expect(scss).toMatch(/&::before\s*\{[\s\S]*?inset: -3px;/)
    expect(scss).toContain('border: 3px solid color-mix(in srgb, var(--card-border-highlight)')
    expect(scss).toContain('inset 0 0 0 3px var(--card-border-inner-shadow)')
    expect(scss).toContain('inset 0 0 0 6px var(--card-inner-border)')
    expect(scss).toContain('inset 0 0 0 9px var(--card-border)')
    expect(scss).toContain('inset 0 0 0 12px var(--card-border-highlight)')
    expect(scss).toContain('inset 0 0 0 15px var(--card-border-outer-glow)')
    expect(scss).toMatch(/&::before\s*\{[\s\S]*?clip-path: polygon\(/)
    expect(scss).toContain('$card-corner-span 0,')
    expect(scss).toContain('calc(100% - #{$card-corner-span}) $card-corner-step,')
    expect(scss).toContain('$card-corner-step $card-corner-step,')
    expect(scss).not.toMatch(/\n {2}&::after\s*\{/)
    expect(scss).not.toContain('var(--card-border-light)')
    expect(scss).not.toContain('var(--card-outer-shadow)')
    expect(scss).not.toContain('var(--card-inner-glow)')
  })

  it('keeps the color lab preview on the same stepped corner recipe', () => {
    expect(lab).toContain('.card-preview::before')
    expect(lab).toContain('clip-path: polygon(')
    expect(lab).toContain('6px 0,')
    expect(lab).toContain('3px 3px,')
  })

  it('builds the pixel separator from hard bands and renders the body directly', () => {
    expect(scss).toMatch(/&__header\s*\{[\s\S]*?&::after/s)
    expect(scss).toContain('var(--card-border-inner-shadow) 0 3px')
    expect(scss).toContain('var(--card-border) 3px 6px')
    expect(scss).toContain('var(--card-border-highlight) 6px 9px')
    expect(scss).toContain('var(--card-border-outer-glow) 9px 12px')
    expect(tsx).not.toContain('stardew-card__frame')
    expect(tsx).not.toContain('stardew-card__body-overlay')
    expect(tsx).not.toMatch(/className="[a-z]/)
  })
})
