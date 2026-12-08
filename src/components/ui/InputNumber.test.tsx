import '@testing-library/jest-dom/vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import InputNumber from './InputNumber'

const getDecrement = () => screen.getByRole('button', { name: 'Decrease' })
const getIncrement = () => screen.getByRole('button', { name: 'Increase' })

describe('InputNumber', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders the parchment field with steppers and a placeholder', () => {
    render(<InputNumber defaultValue={12} placeholder="Quantity" />)

    const input = screen.getByPlaceholderText('Quantity')
    expect(input).toHaveValue('12')
    expect(getDecrement()).toBeInTheDocument()
    expect(getIncrement()).toBeInTheDocument()
  })

  it('steps an uncontrolled value with the ± buttons', () => {
    const onChange = vi.fn()
    render(<InputNumber defaultValue={10} onChange={onChange} />)

    fireEvent.click(getIncrement())
    fireEvent.click(getIncrement())
    fireEvent.click(getDecrement())

    expect(onChange.mock.calls).toEqual([[11], [12], [11]])
    expect(screen.getByRole('textbox')).toHaveValue('11')
  })

  it('keeps the rendered value in controlled mode while reporting changes', () => {
    const onChange = vi.fn()
    render(<InputNumber value={20} onChange={onChange} />)

    fireEvent.click(getIncrement())

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(21)
    // The parent never re-rendered with a new value, so the field holds still.
    expect(screen.getByRole('textbox')).toHaveValue('20')
  })

  it('clamps typed input to the boundaries and settles it on blur', () => {
    const onChange = vi.fn()
    render(<InputNumber min={0} max={100} defaultValue={50} onChange={onChange} />)

    const input = screen.getByRole('textbox')
    // Typing past the shop's rules commits the clamped value right away…
    fireEvent.change(input, { target: { value: '999' } })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(100)
    // …but the ink stays as typed until the blur re-typesets the field.
    expect(input).toHaveValue('999')

    fireEvent.blur(input)
    expect(input).toHaveValue('100')
  })

  it('keeps half-typed input out of the committed value', () => {
    const onChange = vi.fn()
    render(<InputNumber defaultValue={10} onChange={onChange} />)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '-' } })
    fireEvent.change(input, { target: { value: 'abc' } })
    fireEvent.blur(input)

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('10')
  })

  it('formats committed values to the requested precision', () => {
    const onChange = vi.fn()
    render(<InputNumber defaultValue={2.5} step={0.5} precision={1} onChange={onChange} />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveValue('2.5')

    fireEvent.click(getIncrement())
    expect(onChange).toHaveBeenCalledWith(3)
    expect(input).toHaveValue('3.0')
  })

  it('repeats a held stepper and lets the trailing click fall silent', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    render(<InputNumber defaultValue={10} onChange={onChange} />)

    fireEvent.pointerDown(getIncrement(), { pointerId: 1, isPrimary: true })
    // Inside the hold delay nothing moves yet — the first step belongs to the click.
    act(() => {
      vi.advanceTimersByTime(399)
    })
    expect(onChange).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1 + 3 * 120)
    })
    expect(onChange.mock.calls).toEqual([[11], [12], [13]])

    // Release: the trailing click must not add one more.
    fireEvent.pointerUp(getIncrement(), { pointerId: 1 })
    fireEvent.click(getIncrement())
    expect(onChange).toHaveBeenCalledTimes(3)

    // And the flag resets, so the next fresh click steps again.
    fireEvent.click(getIncrement())
    expect(onChange).toHaveBeenCalledTimes(4)
    expect(onChange).toHaveBeenLastCalledWith(14)
  })

  it('stops a released hold when the component unmounts', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { unmount } = render(<InputNumber defaultValue={10} onChange={onChange} />)

    fireEvent.pointerDown(getIncrement(), { pointerId: 1, isPrimary: true })
    unmount()
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(onChange).not.toHaveBeenCalled()
  })

  it('disables the field and both steppers', () => {
    const onChange = vi.fn()
    render(<InputNumber defaultValue={10} disabled onChange={onChange} />)

    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(getDecrement()).toBeDisabled()
    expect(getIncrement()).toBeDisabled()

    fireEvent.click(getIncrement())
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '99' } })

    expect(onChange).not.toHaveBeenCalled()
  })

  it('keeps a read-only field selectable but refuses every edit', () => {
    const onChange = vi.fn()
    render(<InputNumber value={48} readOnly onChange={onChange} />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('readonly')
    expect(getIncrement()).toBeDisabled()

    fireEvent.click(getIncrement())
    fireEvent.change(input, { target: { value: '99' } })

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('48')
  })
})
