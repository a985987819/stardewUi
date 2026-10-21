import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMediaQuery } from './useMediaQuery'

/**
 * jsdom ships no `matchMedia`, so each case installs the smallest possible
 * stand-in: one query, a mutable `matches`, and a way to emit `change`.
 */
function stubMatchMedia(initialMatches: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const list = {
    matches: initialMatches,
    media: '',
    onchange: null,
    addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.delete(listener),
    addListener: (listener: (event: MediaQueryListEvent) => void) => listeners.add(listener),
    removeListener: (listener: (event: MediaQueryListEvent) => void) => listeners.delete(listener),
    dispatchEvent: () => true,
  }

  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => list),
  )

  return {
    emit(next: boolean) {
      list.matches = next
      act(() => {
        for (const listener of listeners) {
          listener({ matches: next } as MediaQueryListEvent)
        }
      })
    },
    listenerCount: () => listeners.size,
  }
}

describe('useMediaQuery', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads the current state on mount', () => {
    stubMatchMedia(true)

    const { result } = renderHook(() => useMediaQuery('(min-width: 900px)'))

    expect(result.current).toBe(true)
  })

  it('follows changes without polling', () => {
    const media = stubMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery('(min-width: 900px)'))

    expect(result.current).toBe(false)

    media.emit(true)

    expect(result.current).toBe(true)
  })

  it('unsubscribes on unmount', () => {
    const media = stubMatchMedia(false)
    const { unmount } = renderHook(() => useMediaQuery('(min-width: 900px)'))

    expect(media.listenerCount()).toBe(1)

    unmount()

    expect(media.listenerCount()).toBe(0)
  })
})
