import { fireEvent, render, screen } from '@testing-library/react'
import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { useClickOutside } from './useClickOutside'

function Panel({ onOutside, enabled = true }: { onOutside: () => void; enabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, onOutside, enabled)

  return (
    <div>
      <div ref={ref} data-testid="inside">
        <button type="button">inside button</button>
      </div>
      <button type="button">outside button</button>
    </div>
  )
}

describe('useClickOutside', () => {
  it('fires for presses outside the element', () => {
    const onOutside = vi.fn()
    render(<Panel onOutside={onOutside} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'outside button' }))

    expect(onOutside).toHaveBeenCalledTimes(1)
  })

  it('stays quiet for presses inside, including nested children', () => {
    const onOutside = vi.fn()
    render(<Panel onOutside={onOutside} />)

    fireEvent.pointerDown(screen.getByTestId('inside'))
    fireEvent.pointerDown(screen.getByRole('button', { name: 'inside button' }))

    expect(onOutside).not.toHaveBeenCalled()
  })

  it('can be switched off without unmounting', () => {
    const onOutside = vi.fn()
    const { rerender } = render(<Panel onOutside={onOutside} enabled={false} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'outside button' }))
    expect(onOutside).not.toHaveBeenCalled()

    rerender(<Panel onOutside={onOutside} enabled />)
    fireEvent.pointerDown(screen.getByRole('button', { name: 'outside button' }))
    expect(onOutside).toHaveBeenCalledTimes(1)
  })

  it('uses the latest handler without resubscribing', () => {
    let calls = 0
    function Counter() {
      const [, setTick] = useState(0)
      const ref = useRef<HTMLDivElement>(null)
      useClickOutside(ref, () => {
        calls += 1
      })

      return (
        <div>
          <div ref={ref} />
          <button type="button" onClick={() => setTick((value) => value + 1)}>
            rerender
          </button>
        </div>
      )
    }

    render(<Counter />)
    fireEvent.click(screen.getByRole('button', { name: 'rerender' }))
    fireEvent.pointerDown(document.body)

    expect(calls).toBe(1)
  })
})
