import { render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useResizeObserver } from './useResizeObserver'

/** jsdom has no ResizeObserver; this records what was observed and lets a test emit. */
function stubResizeObserver() {
  const observed: Element[] = []
  let emit: ((entry: Partial<ResizeObserverEntry>) => void) | null = null
  let disconnected = false

  class FakeObserver {
    private callback: ResizeObserverCallback

    constructor(callback: ResizeObserverCallback) {
      this.callback = callback
      emit = (entry) => this.callback([entry as ResizeObserverEntry], this as unknown as ResizeObserver)
    }

    observe(node: Element) {
      observed.push(node)
    }

    unobserve() {}

    disconnect() {
      disconnected = true
    }
  }

  vi.stubGlobal('ResizeObserver', FakeObserver)

  return {
    observed,
    fire: (entry: Partial<ResizeObserverEntry>) => emit?.(entry),
    isDisconnected: () => disconnected,
  }
}

function Probe({ onResize }: { onResize: (entry: ResizeObserverEntry) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useResizeObserver(ref, onResize)

  return <div ref={ref} data-testid="box" />
}

describe('useResizeObserver', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('observes the referenced element and reports entries', () => {
    const observer = stubResizeObserver()
    const onResize = vi.fn()

    const { getByTestId } = render(<Probe onResize={onResize} />)

    expect(observer.observed).toEqual([getByTestId('box')])

    observer.fire({ contentRect: { width: 320 } as DOMRectReadOnly })

    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize.mock.calls[0][0].contentRect.width).toBe(320)
  })

  it('disconnects on unmount', () => {
    const observer = stubResizeObserver()
    const { unmount } = render(<Probe onResize={() => {}} />)

    unmount()

    expect(observer.isDisconnected()).toBe(true)
  })

  it('does nothing when the browser has no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined)

    expect(() => render(<Probe onResize={() => {}} />)).not.toThrow()
  })
})
