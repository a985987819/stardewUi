import '@testing-library/jest-dom/vitest'
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeContext } from '../../theme/context'
import Card from './Card'

describe('Card theme variables', () => {
  it('injects the default header and body stripe variables from computed theme values', () => {
    const { container } = render(
      <Card title="Quest Board" showTitle>
        Content
      </Card>
    )

    const card = container.firstElementChild as HTMLElement

    expect(card.style.getPropertyValue('--card-header-stripe-1')).toBe('#ffc576')
    expect(card.style.getPropertyValue('--card-header-stripe-2')).toBe('#fdbc6e')
    expect(card.style.getPropertyValue('--card-header-stripe-3')).toBe('#f5b565')
    expect(card.style.getPropertyValue('--card-header-stripe-4')).toBe('#f5ab65')
    expect(card.style.getPropertyValue('--card-body-stripe-1')).not.toBe('')
    expect(card.style.getPropertyValue('--card-body-stripe-8')).not.toBe('')
    expect(card.style.getPropertyValue('--card-text')).toBe('#3a1b0a')
    expect(card.style.getPropertyValue('--card-text-secondary')).toBe('#4a2913')
  })

  it('keeps the header slot and renders body content without a lighting overlay', () => {
    const { container } = render(
      <Card title="Quest Board" showTitle>
        Content
      </Card>
    )

    expect(container.querySelector('[data-slot="card-header"]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="card-body-overlay"]')).not.toBeInTheDocument()
    expect(container.querySelector('[class*="stardew-card__body-content"]')).toHaveTextContent('Content')
  })

  it('exposes independent body lighting variables so the content area keeps its highlight structure', () => {
    const { container } = render(
      <Card title="Quest Board" showTitle>
        Content
      </Card>
    )

    const card = container.firstElementChild as HTMLElement

    expect(card.style.getPropertyValue('--card-body-top-glow')).not.toBe('')
    expect(card.style.getPropertyValue('--card-body-bottom-shadow')).not.toBe('')
    expect(card.style.getPropertyValue('--card-body-right-shadow')).not.toBe('')
  })

  it('derives the full palette from a base color input', () => {
    const renderCard = () =>
      render(
        <Card color="#355123" title="Custom" showTitle>
          Content
        </Card>
      )

    expect(renderCard).not.toThrow()

    const { container } = renderCard()
    const card = container.firstElementChild as HTMLElement

    expect(card.style.getPropertyValue('--card-bg')).toBe('#6aa545')
    expect(card.style.getPropertyValue('--card-border-dark')).toBe('#355123')
    expect(card.style.getPropertyValue('--card-header-stripe-1')).not.toBe('')
    expect(card.style.getPropertyValue('--card-body-stripe-8')).not.toBe('')
  })

  it('exposes the border / highlight / inner-shadow / outer-shadow roles as theme variables', () => {
    const { container } = render(
      <Card color="#274d70" title="Custom" showTitle>
        Content
      </Card>
    )

    const card = container.firstElementChild as HTMLElement

    expect(card.style.getPropertyValue('--card-bg')).toBe('#4988c3')
    // The caller's swatch is the frame seed; the visible body comes from HSL.
    expect(card.style.getPropertyValue('--card-border')).toBe('#274d70')
    expect(card.style.getPropertyValue('--card-border-highlight')).toBe(
      card.style.getPropertyValue('--card-top-highlight')
    )
    expect(card.style.getPropertyValue('--card-border-inner-shadow')).toBe(
      card.style.getPropertyValue('--card-divider-shadow')
    )
    expect(card.style.getPropertyValue('--card-border-outer-glow')).toBe(
      card.style.getPropertyValue('--card-right-edge-shadow')
    )
    expect(card.style.getPropertyValue('--card-outer-shadow')).toMatch(/^rgba\(/)
    expect(card.style.getPropertyValue('--card-outer-shadow-hover')).toMatch(/^rgba\(/)
    expect(card.style.getPropertyValue('--card-outer-shadow-active')).toMatch(/^rgba\(/)
    expect(card.style.getPropertyValue('--card-inner-glow')).toMatch(/^rgba\(/)
  })

  it('uses the stepped-corner pixel panel without legacy frame or gap-border nodes', () => {
    const { container } = render(<Card>Content</Card>)
    const card = container.firstElementChild as HTMLElement
    const plate = card.querySelector('[class*="stardew-card__plate"]')
    const frame = card.querySelector('[class*="stardew-card__frame"]')
    const border = card.querySelector('[class*="stardew-card__border"]')

    expect(card).toBeInTheDocument()
    expect(frame).not.toBeInTheDocument()
    expect(plate).not.toBeInTheDocument()
    expect(border).not.toBeInTheDocument()
    expect(card.style.getPropertyValue('--card-gap-clip')).toBe('')
  })

  it('re-derives the dark lighting set after sinking the day body into night walnut', () => {
    const { container } = render(
      <ThemeContext.Provider value={{ theme: 'dark', resolvedTheme: 'dark', setTheme: () => {} }}>
        <Card surface="lake-night">Content</Card>
      </ThemeContext.Provider>
    )
    const card = container.firstElementChild as HTMLElement

    expect(card.style.getPropertyValue('--card-bg')).toBe('#324353')
    expect(card.style.getPropertyValue('--card-border-dark')).toBe('#1c252d')
    expect(card.style.getPropertyValue('--card-border-outer-glow')).toBe('#080a0a')
  })

  it('falls back to the default theme instead of blanking out on an invalid color', () => {
    const { container } = render(
      <Card color="not-a-color" title="Custom" showTitle>
        Content
      </Card>
    )
    const { container: defaultContainer } = render(
      <Card title="Custom" showTitle>
        Content
      </Card>
    )

    const invalid = container.firstElementChild as HTMLElement
    const fallback = defaultContainer.firstElementChild as HTMLElement

    // A bad value must land on exactly the default card, not on a broken palette.
    expect(invalid.style.getPropertyValue('--card-border-dark')).toBe(
      fallback.style.getPropertyValue('--card-border-dark')
    )
    expect(invalid.style.getPropertyValue('--card-bg')).toBe(fallback.style.getPropertyValue('--card-bg'))
  })
})
