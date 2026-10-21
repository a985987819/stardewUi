import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useControllableState } from './useControllableState'

describe('useControllableState', () => {
  it('owns the value when nothing is passed in', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() =>
      useControllableState({ defaultValue: 'spring', onChange }),
    )

    expect(result.current[0]).toBe('spring')

    act(() => result.current[1]('summer'))

    expect(result.current[0]).toBe('summer')
    expect(onChange).toHaveBeenCalledWith('summer')
  })

  it('reports without owning when a value is passed in', () => {
    const onChange = vi.fn()
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 'spring', onChange }),
      { initialProps: { value: 'spring' as string | undefined } },
    )

    act(() => result.current[1]('summer'))

    // The owner decided `spring`; the hook must not quietly disagree with it.
    expect(result.current[0]).toBe('spring')
    expect(onChange).toHaveBeenCalledWith('summer')

    rerender({ value: 'summer' })
    expect(result.current[0]).toBe('summer')
  })

  it('resolves updater functions against the latest value', () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 1 }))

    act(() => result.current[1]((previous) => previous + 1))
    act(() => result.current[1]((previous) => previous + 1))

    expect(result.current[0]).toBe(3)
  })

  it('keeps the setter stable so it can sit in a dependency array', () => {
    const { result, rerender } = renderHook(() => useControllableState({ defaultValue: 0 }))
    const first = result.current[1]

    rerender()

    expect(result.current[1]).toBe(first)
  })

  it('switches from controlled to uncontrolled without losing the local value', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 'spring' }),
      { initialProps: { value: 'spring' as string | undefined } },
    )

    act(() => result.current[1]('summer'))
    expect(result.current[0]).toBe('spring')

    // Dropping the controlled prop hands ownership back; the internal value was
    // never touched while controlled, so it is still the initial one.
    rerender({ value: undefined })
    expect(result.current[0]).toBe('spring')
  })
})
