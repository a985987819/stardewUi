import { useEffect, useRef, type RefObject } from 'react'

/**
 * Call `handler` when a pointer press lands outside `ref`.
 *
 * Select, Popup and CalendarToolbar each attach their own document listener;
 * a consumer building a dropdown had to write a fourth. `pointerdown` rather
 * than `click`: a menu that closes on press feels immediate, and it also covers
 * the touch case where a click may never be dispatched.
 *
 * The handler is read through a ref so an inline arrow function at the call
 * site does not tear down and re-add the listener on every render.
 */
export function useClickOutside<T extends Element>(
  ref: RefObject<T | null>,
  handler: (event: PointerEvent) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    if (!enabled) return undefined

    const listener = (event: PointerEvent) => {
      const node = ref.current
      // A detached node cannot contain the target; treating that as "outside"
      // would fire the handler for presses that have nothing to do with us.
      if (!node || !node.isConnected) return
      if (event.target instanceof Node && node.contains(event.target)) return
      handlerRef.current(event)
    }

    document.addEventListener('pointerdown', listener)
    return () => document.removeEventListener('pointerdown', listener)
  }, [enabled, ref])
}
