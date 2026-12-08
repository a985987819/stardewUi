import { useEffect } from 'react'

const SITE_NAME = 'Stardew Valley UI'

/**
 * Document title per route.
 *
 * The site is a SPA served from one HTML document, so every route used to share
 * the same `<title>` — bad for search engines and for anyone with five tabs
 * open. Call this from a page component with its localized title; the string is
 * appended to the site name, and the update survives language switches because
 * the page re-renders with the new copy first.
 */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME
  }, [title])
}
