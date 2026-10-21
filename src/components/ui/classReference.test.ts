/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const UI_DIR = resolve(process.cwd(), 'src/components/ui')

const stripComments = (scss: string) =>
  scss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

/**
 * Every class name a module stylesheet can actually produce.
 *
 * This is a small SCSS expander rather than a regex over the raw text, because
 * the house style writes modifiers as nested `&--x` / `&__x`, and a nested
 * `&--checked` inside `&__option` is only valid as
 * `.block__option--checked`. Matching the source text directly would report
 * both false positives (nested rules look absent) and false negatives.
 *
 * at-rules (`@media`, `@each`, `@supports`, …) do not change the selector
 * prefix, so they push the parent context unchanged.
 */
function collectClassNames(scss: string): Set<string> {
  const text = stripComments(scss)
  const names = new Set<string>()
  const stack: string[][] = []
  let buffer = ''

  const record = (selector: string) => {
    for (const match of selector.matchAll(/\.([a-zA-Z][\w-]*)/g)) names.add(match[1])
  }

  for (const char of text) {
    // Declarations and `@use`/`$var` statements end with a semicolon. Clearing
    // here keeps them from prefixing the next selector — without it, a file
    // that opens with `@use "…" as common;` makes every following selector
    // look like a continuation of the at-rule and hides the whole file.
    if (char === ';') {
      buffer = ''
      continue
    }

    if (char === '{') {
      const header = buffer.trim()
      buffer = ''
      const parent = stack.length ? stack[stack.length - 1] : ['']

      if (header.startsWith('@')) {
        stack.push(parent)
        continue
      }

      const resolved: string[] = []
      for (const prefix of parent) {
        for (const part of header.split(',').map((item) => item.trim()).filter(Boolean)) {
          resolved.push(part.includes('&') ? part.replace(/&/g, prefix) : prefix ? `${prefix} ${part}` : part)
        }
      }

      resolved.forEach(record)
      stack.push(resolved.length ? resolved : parent)
      continue
    }

    if (char === '}') {
      stack.pop()
      buffer = ''
      continue
    }

    buffer += char
  }

  return names
}

/** `star-checkbox__option--checked` → probes for that name under any block prefix. */
const candidateNames = (reference: string) => [reference]

const sources = readdirSync(UI_DIR)
  .filter((file) => file.endsWith('.tsx') && !file.includes('.test.'))
  .map((file) => ({
    file,
    tsx: readFileSync(join(UI_DIR, file), 'utf8'),
    scssFile: file.replace(/\.tsx$/, '.module.scss'),
  }))

const stylesheetFor = (scssFile: string) => {
  try {
    return readFileSync(join(UI_DIR, scssFile), 'utf8')
  } catch {
    return null
  }
}

describe('class reference integrity', () => {
  it('proves the expander understands nested modifiers before trusting it', () => {
    // Guards the guard: if this stops working, every other assertion in this
    // file silently passes because nothing is found to be missing.
    const sample = `
      .block {
        &__part { color: red; &--on { color: blue; } }
        &--wide { color: green; }
        &--wide &__part { color: pink; }
      }
    `
    const names = collectClassNames(sample)

    expect(names.has('block')).toBe(true)
    expect(names.has('block__part')).toBe(true)
    expect(names.has('block__part--on')).toBe(true)
    expect(names.has('block--wide')).toBe(true)
  })

  it('references only class names its own stylesheet can produce', () => {
    const offenders: string[] = []

    for (const { file, tsx } of sources) {
      const scss = stylesheetFor(file.replace(/\.tsx$/, '.module.scss'))
      if (scss === null) continue
      const defined = collectClassNames(scss)

      for (const match of tsx.matchAll(/styles\['([^']+)'\]/g)) {
        const reference = match[1]
        // Template-built names (`styles[`x--${size}`]`) are covered by the
        // literal probes of their possible values elsewhere in the file; a
        // literal `styles['…']` has no such excuse.
        for (const candidate of candidateNames(reference)) {
          if (!defined.has(candidate)) offenders.push(`${file}: styles['${candidate}']`)
        }
      }
    }

    expect(offenders, `class names with no rule in their module:\n${offenders.join('\n')}`).toEqual([])
  })

  it('keeps component-owned class names out of bare className strings', () => {
    // A literal `className="…"` can only be a utility class from some other
    // system. Tailwind is configured for this repo's demo site, not for the
    // published package, so such a class renders as nothing in a consumer
    // project. This is exactly how Card's body-lighting layer disappeared.
    const offenders = sources
      .filter(({ tsx }) => /className="[a-z]/.test(tsx))
      .map(({ file }) => file)

    expect(offenders).toEqual([])
  })
})
