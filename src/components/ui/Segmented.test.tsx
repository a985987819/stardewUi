import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Segmented from './Segmented'
import styles from './Segmented.module.scss'

describe('Segmented', () => {
  it('renders the options with radio semantics and the selected one checked', () => {
    render(<Segmented options={['hoe', 'can', 'scythe']} defaultValue="can" aria-label="Tool belt" />)

    const group = screen.getByRole('radiogroup', { name: 'Tool belt' })
    const radios = within(group).getAllByRole('radio')

    expect(radios).toHaveLength(3)
    expect(radios[0]).toHaveTextContent('hoe')
    expect(radios[1]).toHaveAttribute('aria-checked', 'true')
    expect(radios[0]).toHaveAttribute('aria-checked', 'false')

    // Roving tabindex: the selected slice is the group's only tab stop.
    expect(radios[1]).toHaveAttribute('tabindex', '0')
    expect(radios[0]).toHaveAttribute('tabindex', '-1')
  })

  it('switches on click, reports the value once, and stays sticky on the selected slice', () => {
    const onChange = vi.fn()
    render(<Segmented options={['hoe', 'can']} defaultValue="hoe" onChange={onChange} />)

    fireEvent.click(screen.getByRole('radio', { name: 'can' }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('can')
    expect(screen.getByRole('radio', { name: 'can' })).toHaveAttribute('aria-checked', 'true')

    // A native radio never un-selects itself: the second click stays silent.
    fireEvent.click(screen.getByRole('radio', { name: 'can' }))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('keeps the rendered value in controlled mode while still reporting changes', () => {
    const onChange = vi.fn()
    render(<Segmented options={['hoe', 'can']} value="hoe" onChange={onChange} />)

    fireEvent.click(screen.getByRole('radio', { name: 'can' }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('can')
    // The parent never re-rendered with a new value, so the block holds still.
    expect(screen.getByRole('radio', { name: 'can' })).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('radio', { name: 'hoe' })).toHaveAttribute('aria-checked', 'true')
  })

  it('feeds the sliding indicator the slice count and the selected index', () => {
    const { container } = render(<Segmented options={['hoe', 'can', 'scythe']} defaultValue="scythe" />)

    const indicator = container.querySelector(`.${styles['star-segmented__indicator']}`)
    const group = screen.getByRole('radiogroup') as HTMLElement

    expect(group.style.getPropertyValue('--star-segmented-count')).toBe('3')
    expect(group.style.getPropertyValue('--star-segmented-index')).toBe('2')
    expect(indicator).toBeInTheDocument()
  })

  it('moves the selection with the arrow keys and wraps at both ends', () => {
    const onChange = vi.fn()
    render(<Segmented options={['hoe', 'can', 'scythe']} defaultValue="can" onChange={onChange} />)

    const group = screen.getByRole('radiogroup')
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('scythe')
    expect(screen.getByRole('radio', { name: 'scythe' })).toHaveAttribute('aria-checked', 'true')

    // Wraps forward: from the last slice, Right lands back on the first.
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('hoe')

    // And Backwards from the first slice wraps to the last.
    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith('scythe')

    // Vertical arrows drive the same belt.
    fireEvent.keyDown(group, { key: 'ArrowDown' })
    expect(onChange).toHaveBeenLastCalledWith('hoe')
    fireEvent.keyDown(group, { key: 'ArrowUp' })
    expect(onChange).toHaveBeenLastCalledWith('scythe')

    expect(onChange).toHaveBeenCalledTimes(5)
  })

  it('skips disabled slices when walking with the arrow keys', () => {
    const onChange = vi.fn()
    render(
      <Segmented
        options={[
          { label: 'hoe', value: 'hoe' },
          { label: 'can', value: 'can', disabled: true },
          { label: 'scythe', value: 'scythe' },
        ]}
        defaultValue="hoe"
        onChange={onChange}
      />,
    )

    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('scythe')
  })

  it('ignores clicks on a disabled slice and on the whole disabled belt', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <Segmented
        options={[
          { label: 'hoe', value: 'hoe' },
          { label: 'scythe', value: 'scythe', disabled: true },
        ]}
        defaultValue="hoe"
        onChange={onChange}
      />,
    )

    expect(screen.getByRole('radio', { name: 'scythe' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'scythe' }))
    expect(onChange).not.toHaveBeenCalled()

    // Winter shut the whole belt: every slice reads disabled and inert.
    rerender(
      <Segmented
        options={[
          { label: 'hoe', value: 'hoe' },
          { label: 'scythe', value: 'scythe' },
        ]}
        defaultValue="hoe"
        disabled
        onChange={onChange}
      />,
    )

    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('radio', { name: 'hoe' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'hoe' }))
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('hides the indicator while nothing matches the value', () => {
    const { container } = render(<Segmented options={['hoe', 'can']} value="axe" />)

    const group = screen.getByRole('radiogroup')
    expect(group).toHaveClass(styles['is-empty'])
    expect(group.style.getPropertyValue('--star-segmented-index')).toBe('0')
    expect(container.querySelector(`.${styles['star-segmented__indicator']}`)).toBeInTheDocument()
  })
})
