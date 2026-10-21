import { useEffect, useRef, type RefObject } from 'react'

/**
 * Observe an element's box changes.
 *
 * Tab's sliding indicator has its own observer; a consumer measuring a card or
 * a virtualised list needs the same thing. The callback is read through a ref
 * so an inline arrow does not resubscribe on every render.
 */
export function useResizeObserver<T extends Element>(
  ref: RefObject<T | null>,
  callback: (entry: ResizeObserverEntry) => void,
) {
  const callbackRef = useRef(callback)

  // Written after render rather than during it: a ref mutated in the render
  // body is invisible to React 19's compiler and to StrictMode's double render.
  useEffect(() => {
    callbackRef.current = callback
  })

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (typeof ResizeObserver === 'undefined') return undefined

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) callbackRef.current(entry)
    })

    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
}
