import {
  forwardRef,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import styles from './Segmented.module.scss'

/** One clickable slice of the wooden rail. */
export interface StarSegmentedOption {
  /** Stable value reported from `onChange`. */
  value: string
  /** Visible caption printed on the slice. */
  label: ReactNode
  /** Freezes this slice: the indicator skips over it and clicks fall dead. */
  disabled?: boolean
}

/** Scale of the whole rail, matching the input family's two sizes. */
export type StarSegmentedSize = 'small' | 'medium'

export interface StarSegmentedProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /**
   * The choices laid along the rail. A bare string is shorthand for a slice
   * whose label and value are the same word — tool belts read better without
   * the ceremony of `{ label: 'Hoe', value: 'hoe' }` repeated four times.
   */
  options: (StarSegmentedOption | string)[]
  /**
   * Controlled selected value. Leave it out to let the rail own its state —
   * the same `prop ?? internal` shape as the input family.
   */
  value?: string
  /** Starting selection for the uncontrolled mode. */
  defaultValue?: string
  /**
   * Fires with the next selected value. A click on the slice that is already
   * selected stays silent, so callers can count calls as "real changes" —
   * native radios never un-select themselves either.
   */
  onChange?: (value: string) => void
  /** Disables every slice while preserving the selection. */
  disabled?: boolean
  /** Height and type scale of the rail. */
  size?: StarSegmentedSize
  /** Accessible name of the group, announced for the `radiogroup` role. */
  'aria-label'?: string
}

/**
 * Corner staircase of the rail and of the parchment indicator riding on it.
 * The rail uses the Slider's rail scale — 1 level × 3px — because the two sit
 * side by side on form rows and must share one corner rhythm; the indicator
 * is a small self-lit object, so it takes the Alert/Tag thumb scale, 2 × 2,
 * which at 28px tall would be swallowed by a 3px cut.
 */
const RAIL_CORNER_STEPS = 1
const RAIL_CORNER_STEP = 3
const INDICATOR_CORNER_STEPS = 2
const INDICATOR_CORNER_STEP = 2

const RAIL_CLIP_PATH = createSteppedRectClipPath(RAIL_CORNER_STEPS, RAIL_CORNER_STEP)
const INDICATOR_CLIP_PATH = createSteppedRectClipPath(INDICATOR_CORNER_STEPS, INDICATOR_CORNER_STEP)

/** Normalizes the `string | object` union so the render loop sees one shape. */
const toOption = (option: StarSegmentedOption | string): StarSegmentedOption =>
  typeof option === 'string' ? { value: option, label: option } : option

type SegmentedCssVariables = CSSProperties & {
  '--star-segmented-count': string
  '--star-segmented-index': string
  '--star-segmented-rail-clip': string
  '--star-segmented-indicator-clip': string
}

/**
 * Segmented — a wooden rail whose parchment block slides under the selected
 * tool, the farm's tool belt. The block is one equal slice wide and travels
 * there purely by `transform`, so switching tools reads as the block skating
 * along the groove rather than a repaint; the selected label prints in ink on
 * the lit parchment while the rest of the labels stay carved into the wood.
 *
 * Accessibility follows the WAI-ARIA radio pattern: the rail is a
 * `radiogroup`, each slice a `radio` with the selected one the only tab stop,
 * and the arrow keys walk the belt, skipping over disabled slices.
 */
function StarSegmented(
  {
    options,
    value,
    defaultValue,
    onChange,
    disabled = false,
    size = 'medium',
    'aria-label': ariaLabel,
    className,
    style,
    onKeyDown,
    ...rest
  }: StarSegmentedProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const slices = options.map(toOption)

  // Uncontrolled support, same `prop ?? internal` shape as the input family.
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue)
  const selectedValue = value ?? internalValue
  const selectedIndex = slices.findIndex((slice) => slice.value === selectedValue)

  /** Refs to every slice button, so the arrow keys can move real focus. */
  const sliceRefs = useRef<(HTMLButtonElement | null)[]>([])

  const select = (slice: StarSegmentedOption) => {
    if (disabled || slice.disabled) return
    // Sticky, like a native radio: re-clicking the selected slice never
    // empties the belt and never re-reports the same value.
    if (slice.value === selectedValue) return

    if (value === undefined) setInternalValue(slice.value)
    onChange?.(slice.value)
  }

  /**
   * Walks the belt one slice at a time, wrapping at both ends and skipping
   * disabled slices. From "nothing selected" the keys pick up the nearest end
   * the way a native radio group does: Right lands on the first slice, Left
   * on the last.
   */
  const handleStarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || slices.length === 0) return

    // Right and Down walk the belt forward, Left and Up walk it back — the
    // same mapping a native radio group uses.
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (step === 0) return

    event.preventDefault()

    const count = slices.length
    const start = selectedIndex === -1 ? (step === 1 ? -1 : 0) : selectedIndex

    for (let offset = 1; offset <= count; offset += 1) {
      const index = (((start + step * offset) % count) + count) % count
      const slice = slices[index]
      if (slice.disabled) continue

      select(slice)
      sliceRefs.current[index]?.focus()
      break
    }
  }

  /**
   * Roving tabindex per the radio pattern: exactly one slice is a tab stop —
   * the selected one, or the first enabled slice when the belt starts empty.
   */
  const firstEnabledIndex = slices.findIndex((slice) => !slice.disabled)
  const rovingIndex = selectedIndex >= 0 ? selectedIndex : firstEnabledIndex

  const cssVariables: SegmentedCssVariables = {
    // Division by a var() is valid calc(); the indicator derives its width
    // from the count so an option added later re-balances without JS.
    '--star-segmented-count': String(Math.max(slices.length, 1)),
    '--star-segmented-index': String(Math.max(selectedIndex, 0)),
    '--star-segmented-rail-clip': RAIL_CLIP_PATH,
    '--star-segmented-indicator-clip': INDICATOR_CLIP_PATH,
  }

  return (
    <div
      {...rest}
      ref={ref}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={classNames(
        styles['star-segmented'],
        styles[`star-segmented--${size}`],
        selectedIndex < 0 && styles['is-empty'],
        disabled && styles['is-disabled'],
        className,
      )}
      style={{ ...cssVariables, ...style }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // A consumer that already handled the key keeps the wheel; the rail
        // only answers keys it owns.
        if (!event.defaultPrevented) handleStarKeyDown(event)
      }}
    >
      {/* The sliding soul: a parchment block under the labels. It is one
          slice wide and moves purely by translateX, so a switch is a
          compositor-only ride along the groove. */}
      <span className={styles['star-segmented__indicator']} aria-hidden />
      {slices.map((slice, index) => {
        const selected = index === selectedIndex
        const sliceDisabled = disabled || Boolean(slice.disabled)

        return (
          <button
            key={slice.value}
            ref={(node) => {
              sliceRefs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={sliceDisabled}
            tabIndex={sliceDisabled || index !== rovingIndex ? -1 : 0}
            className={classNames(
              styles['star-segmented__option'],
              selected && styles['is-selected'],
            )}
            onClick={() => select(slice)}
          >
            {slice.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * The ref lands on the group root. The slices are buttons inside it, so a
 * caller focusing the control lands on the selected slice's tab stop.
 */
const StarSegmentedWithRef = forwardRef<HTMLDivElement, StarSegmentedProps>(StarSegmented)

export { StarSegmentedWithRef as StarSegmented }
export default StarSegmentedWithRef
