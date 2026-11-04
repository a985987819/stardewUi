import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Slider from './Slider'
import styles from './Slider.module.scss'

/** Points the fake rail at a 100px-wide box starting at x=0. */
const mockRailGeometry = (track: Element) => {
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 100,
    bottom: 16,
    width: 100,
    height: 16,
    toJSON: () => ({}),
  } as DOMRect)
}

const getTrack = (container: HTMLElement) =>
  container.querySelector(`.${styles['star-slider__track']}`) as HTMLElement

describe('Slider', () => {
  it('exposes the slider semantics and the value plate', () => {
    render(<Slider label="Water valve" defaultValue={40} showValue />)

    const slider = screen.getByRole('slider', { name: 'Water valve' })
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '100')
    expect(slider).toHaveAttribute('aria-valuenow', '40')
    expect(slider).toHaveAttribute('aria-valuetext', '40')
    expect(screen.getByText('40')).toBeInTheDocument()
  })

  it('steps an uncontrolled value with the arrow keys', () => {
    const onChange = vi.fn()
    render(<Slider defaultValue={30} onChange={onChange} />)

    const slider = screen.getByRole('slider')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    fireEvent.keyDown(slider, { key: 'ArrowUp' })
    fireEvent.keyDown(slider, { key: 'ArrowDown' })

    expect(onChange.mock.calls).toEqual([[31], [32], [31]])
    expect(slider).toHaveAttribute('aria-valuenow', '31')
  })

  it('jumps to the rails with Home and End and clamps past them', () => {
    const onChange = vi.fn()
    render(<Slider min={0} max={100} defaultValue={50} onChange={onChange} />)

    const slider = screen.getByRole('slider')
    fireEvent.keyDown(slider, { key: 'End' })
    expect(slider).toHaveAttribute('aria-valuenow', '100')

    // Already at max: the clamp lands on the same value, so nothing fires.
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(slider, { key: 'Home' })
    expect(slider).toHaveAttribute('aria-valuenow', '0')
    expect(onChange.mock.calls).toEqual([[100], [0]])
  })

  it('stays on the rendered value in controlled mode while reporting changes', () => {
    const onChange = vi.fn()
    render(<Slider value={20} onChange={onChange} />)

    const slider = screen.getByRole('slider')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(21)
    // The parent never re-rendered with a new value, so the thumb holds still.
    expect(slider).toHaveAttribute('aria-valuenow', '20')
  })

  it('jumps to a clicked position and snaps it to the step', () => {
    const onChange = vi.fn()
    const { container } = render(<Slider min={0} max={100} step={25} onChange={onChange} />)

    const track = getTrack(container)
    mockRailGeometry(track)
    // 60% of the rail → raw 60 → snapped to the nearest 25-step: 50.
    fireEvent.pointerDown(track, { clientX: 60, pointerId: 1, isPrimary: true })
    fireEvent.pointerUp(track, { pointerId: 1 })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(50)
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50')
  })

  it('tracks a drag across pointer moves, firing once per real change', () => {
    const onChange = vi.fn()
    const { container } = render(<Slider defaultValue={0} onChange={onChange} />)

    const track = getTrack(container)
    mockRailGeometry(track)
    fireEvent.pointerDown(track, { clientX: 50, pointerId: 1, isPrimary: true })
    fireEvent.pointerMove(track, { clientX: 75, pointerId: 1 })
    // Same value again: no duplicate call.
    fireEvent.pointerMove(track, { clientX: 75, pointerId: 1 })
    fireEvent.pointerUp(track, { pointerId: 1 })

    expect(onChange.mock.calls).toEqual([[50], [75]])
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75')
  })

  it('ignores a disabled slider entirely', () => {
    const onChange = vi.fn()
    const { container } = render(<Slider defaultValue={40} disabled onChange={onChange} />)

    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-disabled', 'true')
    // Out of the tab order entirely: a muted control must not trap focus.
    expect(slider).toHaveAttribute('tabindex', '-1')

    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    const track = getTrack(container)
    mockRailGeometry(track)
    fireEvent.pointerDown(track, { clientX: 80, pointerId: 1, isPrimary: true })

    expect(onChange).not.toHaveBeenCalled()
    expect(slider).toHaveAttribute('aria-valuenow', '40')
  })
})
