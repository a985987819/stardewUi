import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseControllableStateOptions<T> {
  /** Controlled value. Leave `undefined` to let the hook own the state. */
  value?: T
  /** Starting value for the uncontrolled mode; may be a lazy initialiser. */
  defaultValue: T | (() => T)
  /** Fired on every change request, in both modes. */
  onChange?: (next: T) => void
}

/**
 * One `value ?? internal` implementation for every control in the kit.
 *
 * Input, Select, Checkbox, Radio, Switch, Collapse, Dialog and Drawer each grew
 * their own copy of this pattern. They all behaved the same way, which is why
 * nobody noticed — but every new control re-derived the same three decisions:
 * when to write local state, when to call the callback, and how to support
 * updater functions.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [T, (next: T | ((previous: T) => T)) => void] {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState<T>(defaultValue)
  const current = isControlled ? (value as T) : internalValue

  // The setter is stable across renders so a caller can put it in a dependency
  // array (or hand it to a memoised child) without churning the child. The
  // values it needs are therefore read from a ref that is refreshed after each
  // render — writing a ref during render breaks React 19's compiler and
  // StrictMode's double invocation.
  const latest = useRef({ current, onChange, isControlled })
  useEffect(() => {
    latest.current = { current, onChange, isControlled }
  })

  const setValue = useCallback((next: T | ((previous: T) => T)) => {
    const { current: previous, onChange, isControlled } = latest.current
    const resolved = typeof next === 'function' ? (next as (previous: T) => T)(previous) : next

    if (!isControlled) setInternalValue(resolved)
    onChange?.(resolved)
  }, [])

  return [current, setValue]
}
