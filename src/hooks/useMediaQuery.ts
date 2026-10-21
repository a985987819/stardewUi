import { useEffect, useState } from 'react'

/**
 * Track a CSS media query.
 *
 * BackToTop hand-rolled the one `matchMedia` call the library needed; every
 * consumer building a responsive layout needs the rest. SSR-safe: with no
 * `window` it returns `defaultValue` (and the first client effect corrects it),
 * so a server render does not throw and does not flash the wrong answer.
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return defaultValue
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined

    const list = window.matchMedia(query)
    const handleChange = (event: MediaQueryListEvent) => setMatches(event.matches)

    // `addEventListener` is the modern spelling; the fallback keeps very old
    // Safari working without a dependency.
    if (typeof list.addEventListener === 'function') {
      list.addEventListener('change', handleChange)
      return () => list.removeEventListener('change', handleChange)
    }

    list.addListener(handleChange)
    return () => list.removeListener(handleChange)
  }, [query])

  return matches
}
