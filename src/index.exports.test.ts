/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

const barrel = read('src/index.ts')
const i18nBarrel = read('src/i18n/index.ts')
const hooksBarrel = read('src/hooks/index.ts')

/**
 * Exports that reach a file but not the package.
 *
 * `src/i18n/` was complete for months — provider, context, dictionaries,
 * interpolation — while `src/index.ts` re-exported none of it. Nothing failed:
 * not `tsc`, not lint, not a single one of the 1200+ tests, because nothing was
 * broken. The library simply could not be told which language to speak, so
 * every consumer got 确认/取消 on an otherwise English page.
 *
 * That is the failure mode this guard exists for: a correct implementation
 * with no door to it.
 */

/**
 * URL query-param helpers. `?lang=en` is this docs site's routing convention,
 * not part of the component API — a consumer app has its own router and would
 * never call these.
 */
const DEMO_ONLY = new Set([
  'LANG_PARAM',
  'parseLangParam',
  'syncDocumentLang',
  'writeLangParam',
  'useLangQueryParam',
])

/** Names in `export { A, B }` / `export type { A }` / `export { A as B }` lists. */
function exportedNames(source: string): string[] {
  const names: string[] = []

  for (const match of source.matchAll(/export\s+(?:type\s+)?\{([^}]+)\}/g)) {
    for (const entry of match[1].split(',')) {
      // `export { Foo, type Bar }` puts the modifier inside the brace list.
      const cleaned = entry.trim().replace(/^type\s+/, '')
      const parts = cleaned.split(/\s+as\s+/)
      const name = (parts[1] ?? parts[0]).trim()
      if (name) names.push(name)
    }
  }

  return names
}

const reachesBarrel = (name: string) =>
  new RegExp(`\\b${name}\\b`).test(barrel)

describe('package entry exports', () => {
  it('exposes every public i18n symbol', () => {
    const missing = exportedNames(i18nBarrel)
      .filter((name) => !DEMO_ONLY.has(name))
      .filter((name) => !reachesBarrel(name))

    expect(missing, `exported from src/i18n but not from src/index.ts: ${missing.join(', ')}`).toEqual([])
  })

  it('exposes the providers and hooks a consumer needs to mount a language', () => {
    // Named explicitly as well as covered by the sweep above: these four are
    // the minimum for a bilingual app, and a refactor that renames the barrel
    // entry would otherwise only fail the generic check.
    for (const name of ['I18nProvider', 'useI18n', 'useOptionalI18n', 'interpolate', 'Lang']) {
      expect(reachesBarrel(name), `${name} is not reachable from src/index.ts`).toBe(true)
    }
  })

  it('forwards the hooks barrel wholesale', () => {
    // `export * from './hooks'` is what makes a new hook public the moment it
    // is added to that barrel — no second registration step to forget.
    expect(barrel).toMatch(/export \* from '\.\/hooks'/)
    expect(hooksBarrel).toMatch(/export \* from '\.\/use/)
  })

  it('forwards the component barrel wholesale', () => {
    expect(barrel).toMatch(/export \* from '\.\/components\/ui'/)
  })
})
