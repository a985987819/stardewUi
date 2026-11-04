import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { Minus, Plus } from 'lucide-react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import styles from './InputNumber.module.scss'

export interface StarInputNumberProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'children' | 'defaultValue'> {
  /**
   * Controlled value. Leave it out to let the field own its state — the same
   * `prop ?? internal` shape as the text Input. A value outside `[min, max]`
   * is clamped on the way in, never displayed raw.
   */
  value?: number
  /** Starting value for the uncontrolled mode. */
  defaultValue?: number
  /** Lowest acceptable number. Typed input and steppers alike clamp here. */
  min?: number
  /** Highest acceptable number. Typed input and steppers alike clamp here. */
  max?: number
  /** Distance per ± button press. Typed input is clamped but not re-gridded. */
  step?: number
  /**
   * Decimal places to keep, from 0 up. Committing a value rounds to this many
   * places and the field reformats on blur, so `step={0.5}` can never leave
   * `0.30000000000000004`-shaped dust on the ledger.
   */
  precision?: number
  /** Stops typing, steppers, and hold-to-repeat, and mutes the field. */
  disabled?: boolean
  /**
   * Keeps the ink at full weight — the value is still selectable content — but
   * refuses every edit: the field reads back as read-only and the steppers
   * switch themselves off.
   */
  readOnly?: boolean
  /**
   * Fires with the next committed number whenever the value actually changed.
   * Typing fires it per keystroke with the clamped value; pressing a stepper
   * past `max` at the boundary stays silent.
   */
  onChange?: (value: number) => void
  /** Placeholder shown while the field holds no readable number. */
  placeholder?: string
  /** Accessible name of the built-in decrement (−) button. */
  decrementLabel?: string
  /** Accessible name of the built-in increment (+) button. */
  incrementLabel?: string
}

/**
 * Corner staircase of the field frame: 2 levels × 4px — the exact geometry of
 * the text `Input`, so a slider-labelled form and a stepper-carrying form share
 * one corner rhythm. The ring and the parchment fill are inset by 4px (see
 * `$input-number-frame-width` in `InputNumber.module.scss`), which keeps the
 * border an even width around the stepped corners.
 */
const FIELD_CORNER_STEPS = 2
const FIELD_CORNER_STEP = 4

/** The ± steppers are small controls, so they use the Alert/Tag 2×2 scale. */
const BUTTON_CORNER_STEPS = 2
const BUTTON_CORNER_STEP = 2

const FIELD_CLIP_PATH = createSteppedRectClipPath(FIELD_CORNER_STEPS, FIELD_CORNER_STEP)
const BUTTON_CLIP_PATH = createSteppedRectClipPath(BUTTON_CORNER_STEPS, BUTTON_CORNER_STEP)

/** A press held this long before the repeat clicks start counting as "bulk". */
const HOLD_DELAY_MS = 400
/** And then one step lands every this many milliseconds until release. */
const HOLD_REPEAT_MS = 120

type InputNumberCssVariables = CSSProperties & {
  '--star-input-number-clip': string
  '--star-input-number-button-clip': string
}

/**
 * InputNumber — Pierre's stock-count field: a parchment text box flanked by
 * pixel − / + steppers. The field material is the text Input's own, so the two
 * sit side by side in a form without a seam; typing and stepping meet at the
 * same clamp, and a held stepper keeps counting like a bulk restock.
 */
function StarInputNumber(
  {
    value,
    defaultValue,
    min = -Infinity,
    max = Infinity,
    step = 1,
    precision,
    disabled = false,
    readOnly = false,
    onChange,
    placeholder,
    decrementLabel = 'Decrease',
    incrementLabel = 'Increase',
    className,
    style,
    id,
    ...rest
  }: StarInputNumberProps,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const generatedId = useId()
  const inputId = id ?? `star-input-number-${generatedId}`

  const clampValue = (raw: number) => Math.min(max, Math.max(min, raw))
  const applyPrecision = (raw: number) =>
    precision !== undefined && precision >= 0 ? Number(raw.toFixed(precision)) : raw
  /** Clamps, rounds, and refuses non-numbers — the single gate every commit passes. */
  const sanitize = (raw: number, fallback: number) =>
    Number.isFinite(raw) ? applyPrecision(clampValue(raw)) : fallback

  const [internalValue, setInternalValue] = useState(() =>
    sanitize(defaultValue ?? (Number.isFinite(min) ? min : 0), 0),
  )
  const current = value ?? internalValue

  // The last value the component emitted, so the suppression check stays
  // truthful across the rapid clicks a hold produces. Re-armed from the
  // rendered value in an effect for externally driven controlled updates.
  const latestValueRef = useRef(current)
  useEffect(() => {
    latestValueRef.current = current
  }, [current])

  // What the player is mid-typing, kept verbatim so "12." and "-" survive.
  // Null means the field is resting and should show the committed value.
  const [draft, setDraft] = useState<string | null>(null)

  const formatDisplay = (raw: number) => {
    if (!Number.isFinite(raw)) return ''
    return precision !== undefined && precision >= 0 ? raw.toFixed(precision) : String(Number(raw.toFixed(10)))
  }
  const display = draft ?? formatDisplay(current)

  const commitValue = (raw: number) => {
    if (disabled || readOnly) return

    const next = sanitize(raw, latestValueRef.current)
    const changed = next !== latestValueRef.current

    if (value === undefined) {
      latestValueRef.current = next
      setInternalValue(next)
    }

    if (changed) {
      latestValueRef.current = next
      onChange?.(next)
    }
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    // A muted field ignores programmatic change events too, so tests and
    // tooling cannot smuggle a draft past the disabled / read-only gate.
    if (disabled || readOnly) return

    const text = event.target.value
    setDraft(text)

    const trimmed = text.trim()
    // An empty field or a lone minus is mid-thought, not a number — keep the
    // draft, wait for the blur to settle it back to the committed value.
    if (trimmed === '') return
    const parsed = Number(trimmed)
    if (!Number.isFinite(parsed)) return

    commitValue(parsed)
  }

  const handleBlur = () => {
    // Drop the draft: the field falls back to the formatted committed value,
    // which is where half-typed and clamped input both come to rest.
    setDraft(null)
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter settles the edit — same net effect as clicking away.
    if (event.key === 'Enter') event.currentTarget.blur()
  }

  const stepSize = step > 0 ? step : 1

  const stepBy = (direction: -1 | 1) => {
    if (disabled || readOnly) return

    setDraft(null)
    commitValue(latestValueRef.current + direction * stepSize)
  }

  // ---- hold-to-repeat -------------------------------------------------------
  // Press-and-hold restocks in bulk: after HOLD_DELAY_MS the stepper repeats
  // every HOLD_REPEAT_MS until release. The single step comes from the click,
  // so the repeat sets a flag that suppresses that trailing click — otherwise
  // every long hold would end one item over.

  const holdTimerRef = useRef<number | null>(null)
  const holdIntervalRef = useRef<number | null>(null)
  const holdRepeatedRef = useRef(false)

  const stopHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current)
      holdIntervalRef.current = null
    }
  }, [])

  // Unmount with a hold in flight must not leave a timer stepping a dead tree.
  useEffect(() => stopHold, [stopHold])

  const startHold = (direction: -1 | 1) => {
    stopHold()
    holdRepeatedRef.current = false

    holdTimerRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        holdRepeatedRef.current = true
        stepBy(direction)
      }, HOLD_REPEAT_MS)
    }, HOLD_DELAY_MS)
  }

  const handleStepPointerDown = (event: PointerEvent<HTMLButtonElement>, direction: -1 | 1) => {
    if (disabled || readOnly || !event.isPrimary) return
    startHold(direction)
  }

  const handleStepClick = (direction: -1 | 1) => {
    // A hold already did the stepping; this click is just the release.
    if (holdRepeatedRef.current) {
      holdRepeatedRef.current = false
      return
    }
    stepBy(direction)
  }

  const cssVariables: InputNumberCssVariables = {
    '--star-input-number-clip': FIELD_CLIP_PATH,
    '--star-input-number-button-clip': BUTTON_CLIP_PATH,
  }

  return (
    <div
      className={classNames(
        styles['star-input-number'],
        disabled && styles['is-disabled'],
        readOnly && styles['is-readonly'],
        className,
      )}
      style={{ ...cssVariables, ...style }}
    >
      {/* One `clip-path` can only cut one outline and it takes `box-shadow`
          with it, so the halo, the ring, and the parchment fill are separate
          absolutely positioned layers sharing the same polygon — the exact
          stack the text Input uses. */}
      <span className={styles['star-input-number__glow']} aria-hidden />
      <span className={styles['star-input-number__plate']} aria-hidden />
      <div className={styles['star-input-number__field']}>
        <button
          type="button"
          className={styles['star-input-number__step']}
          aria-label={decrementLabel}
          disabled={disabled || readOnly}
          onPointerDown={(event) => handleStepPointerDown(event, -1)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onClick={() => handleStepClick(-1)}
        >
          <Minus size={12} strokeWidth={3} aria-hidden />
        </button>
        <input
          {...rest}
          id={inputId}
          ref={ref}
          className={styles['star-input-number__control']}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={display}
          onChange={handleInputChange}
          onBlur={(event) => {
            handleBlur()
            rest.onBlur?.(event)
          }}
          onKeyDown={(event) => {
            handleInputKeyDown(event)
            rest.onKeyDown?.(event)
          }}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={placeholder}
        />
        <button
          type="button"
          className={styles['star-input-number__step']}
          aria-label={incrementLabel}
          disabled={disabled || readOnly}
          onPointerDown={(event) => handleStepPointerDown(event, 1)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onClick={() => handleStepClick(1)}
        >
          <Plus size={12} strokeWidth={3} aria-hidden />
        </button>
      </div>
    </div>
  )
}

const StarInputNumberWithRef = forwardRef<HTMLInputElement, StarInputNumberProps>(StarInputNumber)

export { StarInputNumberWithRef as StarInputNumber }
export default StarInputNumberWithRef
