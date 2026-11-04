import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import Popconfirm from './Popconfirm'
import styles from './Popconfirm.module.scss'

const TRIGGER_LABEL = 'Sell crops'
const TITLE = 'Sell to Pierre?'
const DESCRIPTION = '89 parsnips for 623g.'

function openBubble(props: Partial<React.ComponentProps<typeof Popconfirm>> = {}) {
  const { container } = render(
    <Popconfirm title={TITLE} description={DESCRIPTION} {...props}>
      <button type="button">{TRIGGER_LABEL}</button>
    </Popconfirm>,
  )
  fireEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
  return container
}

describe('Popconfirm', () => {
  it('raises the bubble on trigger click and names it after the title', () => {
    render(
      <Popconfirm title={TITLE} description={DESCRIPTION}>
        <button type="button">{TRIGGER_LABEL}</button>
      </Popconfirm>,
    )

    expect(screen.queryByRole('alertdialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }))

    const bubble = screen.getByRole('alertdialog')
    expect(bubble).toHaveTextContent(TITLE)
    expect(within(bubble).getByText(DESCRIPTION)).toBeInTheDocument()

    // The trigger announces the state change to assistive tech.
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-controls', bubble.id)
  })

  it('confirms: fires onConfirm, closes, and never reports a cancel', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    openBubble({ onConfirm, onCancel })

    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirm' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('cancels: fires onCancel and closes', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    openBubble({ onConfirm, onCancel })

    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('reports the wanted state to a controlled caller and leaves the state to them', () => {
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()

    render(
      <Popconfirm open title={TITLE} onOpenChange={onOpenChange} onConfirm={onConfirm}>
        <button type="button">{TRIGGER_LABEL}</button>
      </Popconfirm>,
    )

    // Controlled: visible without any click, and confirming only *reports* the
    // close — the bubble stays until the owner flips `open`.
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirm' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('toggles through onOpenChange when the trigger is clicked while controlled', () => {
    const onOpenChange = vi.fn()
    render(
      <Popconfirm open={false} title={TITLE} onOpenChange={onOpenChange}>
        <button type="button">{TRIGGER_LABEL}</button>
      </Popconfirm>,
    )

    fireEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('starts open with defaultOpen', () => {
    render(
      <Popconfirm defaultOpen title={TITLE}>
        <button type="button">{TRIGGER_LABEL}</button>
      </Popconfirm>,
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('marks the danger mood on the plate', () => {
    const container = openBubble({ danger: true })

    expect(container.firstChild).toHaveClass(styles['star-popconfirm--danger'])
  })

  it('parks the trigger when disabled', () => {
    render(
      <Popconfirm disabled title={TITLE}>
        <button type="button">{TRIGGER_LABEL}</button>
      </Popconfirm>,
    )

    fireEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }))

    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(screen.getByRole('button', { name: TRIGGER_LABEL })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('closes on Escape and reports it as a cancel', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    openBubble({ onConfirm, onCancel })

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('takes localized key labels', () => {
    openBubble({ okText: '砍！', cancelText: '饶它一命' })

    const bubble = screen.getByRole('alertdialog')
    expect(within(bubble).getByRole('button', { name: '砍！' })).toBeInTheDocument()
    expect(within(bubble).getByRole('button', { name: '饶它一命' })).toBeInTheDocument()
    expect(within(bubble).queryByRole('button', { name: 'Confirm' })).toBeNull()
  })

  it('lands focus on the confirm key while open and walks it back on close', () => {
    render(
      <Popconfirm title={TITLE}>
        <button type="button">{TRIGGER_LABEL}</button>
      </Popconfirm>,
    )
    // Focus the trigger first, the way a keyboard user arrives here: the trap
    // restores to whatever was focused when the bubble opened.
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL })
    trigger.focus()
    fireEvent.click(trigger)

    const okButton = within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirm' })
    expect(okButton).toHaveFocus()

    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('forwards extra props onto the confirm key', () => {
    openBubble({ okButtonProps: { disabled: true } })

    expect(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirm' }),
    ).toBeDisabled()
  })
})

/**
 * A full controlled flow, the way a page actually wires it: the page owns
 * `open`, the bubble reports every state change, and the panel mirrors it.
 */
describe('Popconfirm controlled flow', () => {
  it('mirrors the page state end to end', () => {
    const onConfirm = vi.fn()

    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Popconfirm
            open={open}
            onOpenChange={setOpen}
            title={TITLE}
            onConfirm={onConfirm}
          >
            <button type="button">{TRIGGER_LABEL}</button>
          </Popconfirm>
          <output>{open ? 'open' : 'closed'}</output>
        </>
      )
    }

    render(<Harness />)

    expect(screen.getByText('closed')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
    expect(screen.getByText('open')).toBeInTheDocument()

    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(screen.getByText('closed')).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })
})
