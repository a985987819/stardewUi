import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import { mergeRefs } from '../../utils/mergeRefs'
import styles from './Slider.module.scss'

export interface StarSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'children' | 'defaultValue'> {
  /**
   * Controlled value. Leave it out to let the slider own its state — the same
   * `prop ?? internal` shape as the input family. A value outside
   * `[min, max]` is clamped, never rendered raw.
   */
  value?: number
  /** Starting value for the uncontrolled mode. */
  defaultValue?: number
  /** Rail minimum. Home jumps here; the thumb never goes past it. */
  min?: number
  /** Rail maximum. End jumps here; the thumb never goes past it. */
  max?: number
  /**
   * Distance per step. Both the arrow keys and a raw pointer position snap to
   * this scale, so a fractional pixel drop can never leave the value off-grid
   * (0.1 + 0.2 must read 0.3, not 0.30000000000000004).
   */
  step?: number
  /** Stops pointer and keyboard input, mutes the colours, keeps the last read. */
  disabled?: boolean
  /**
   * Accessible name announced by screen readers for the whole control. It is
   * deliberately not rendered — the demo slot titles are the visible copy, and
   * a slider's glyph carries no text of its own.
   */
  label?: string
  /**
   * Fires with the next committed value. Only called when the value actually
   * changed: a click on the current position, an arrow key at a rail end, or a
   * drag that snaps back to the same step all stay silent, so callers can
   * count calls as "real changes".
   */
  onChange?: (value: number) => void
  /** Shows the pixel value plate beside the rail, always reading the current value. */
  showValue?: boolean
}

/**
 * Corner staircase of the rail and of every plate sitting on it: 1 level × 3px.
 * The groove and the fill are inset by exactly this 3px (see
 * `$slider-groove-inset` in `Slider.module.scss`), which is what keeps the
 * fill's stepped corners aligned with the groove's at every ratio — the same
 * coupling `Card` and `Input` rely on between frame width and clip steps.
 */
const RAIL_CORNER_STEPS = 1
const RAIL_CORNER_STEP = 3

/**
 * The thumb is its own small control, so it uses the Alert/Tag scale —
 * 2 levels × 2px — rather than the rail's 3px; at 16px square a 3px cut would
 * eat half the face.
 */
const THUMB_CORNER_STEPS = 2
const THUMB_CORNER_STEP = 2

const RAIL_CLIP_PATH = createSteppedRectClipPath(RAIL_CORNER_STEPS, RAIL_CORNER_STEP)
const THUMB_CLIP_PATH = createSteppedRectClipPath(THUMB_CORNER_STEPS, THUMB_CORNER_STEP)

/** Rounds away float dust so `0.1 + 0.2` steps land exactly on `0.3`. */
const snapToStep = (raw: number, min: number, step: number) => {
  if (!(step > 0)) return raw
  const steps = Math.round((raw - min) / step)
  return Number((min + steps * step).toFixed(10))
}

const clampValue = (raw: number, min: number, max: number) => Math.min(max, Math.max(min, raw))

/** `31.200000000000003` → `"31.2"`, for the value plate and `aria-valuetext`. */
const formatNumber = (value: number) => String(Number(value.toFixed(10)))

type SliderCssVariables = CSSProperties & {
  '--star-slider-ratio': string
  '--star-slider-rail-clip': string
  '--star-slider-thumb-clip': string
}

/**
 * Slider — a wooden rail with a pixel-square thumb, the farm's water valve.
 * The filled segment runs from the rail's start to the thumb, so "how far the
 * water has come" is the same read as "what the value is".
 *
 * Pointer: a press anywhere on the track jumps there, then drag follows the
 * pointer with capture held, so sliding past the rail keeps tracking. Keyboard:
 * arrows step, Home/End hit the rails — the thumb itself is focusable, per the
 * WAI-ARIA slider pattern.
 */
function StarSlider(
  {
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    label,
    onChange,
    showValue = false,
    className,
    style,
    onKeyDown,
    ...rest
  }: StarSliderProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  // Uncontrolled support, same `prop ?? internal` shape as the input family.
  const [internalValue, setInternalValue] = useState(() =>
    clampValue(snapToStep(defaultValue ?? min, min, step), min, max),
  )
  const current = clampValue(value ?? internalValue, min, max)

  /**
   * The last value the component emitted, kept in a ref so the suppression
   * check in `commitValue` works across the rapid pointermove events a drag
   * produces — several can land between two renders. Synced from the rendered
   * value in an effect so an external controlled update re-arms it.
   */
  const latestValueRef = useRef(current)
  useEffect(() => {
    latestValueRef.current = current
  }, [current])

  const rootRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLSpanElement | null>(null)
  const draggingRef = useRef(false)
  const pointerIdRef = useRef<number | null>(null)

  const ratio = max > min ? (current - min) / (max - min) : 0

  const commitValue = (raw: number) => {
    if (disabled) return

    const next = clampValue(snapToStep(raw, min, step), min, max)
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

  /** Rail position → raw value. A zero-width rail (jsdom, hidden tabs) reads null. */
  const valueFromPointer = (event: PointerEvent<HTMLSpanElement>) => {
    const track = trackRef.current
    if (!track) return null

    const rect = track.getBoundingClientRect()
    if (rect.width <= 0) return null

    const pointerRatio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    return min + pointerRatio * (max - min)
  }

  const handlePointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    if (disabled || !event.isPrimary) return

    const raw = valueFromPointer(event)
    if (raw === null) return

    draggingRef.current = true
    pointerIdRef.current = event.pointerId

    // 拖动期间独占指针，手滑出轨道外也不会丢事件。jsdom 没实现指针捕获，
    // 所以这里要挡一下 —— 它只是体验优化，拿不到也不该让拖拽整体失败。
    const track = trackRef.current
    if (track && typeof track.setPointerCapture === 'function') {
      track.setPointerCapture(event.pointerId)
    }

    // Focus follows the pointer, so the arrow keys keep working right after a
    // click without a second Tab into the control.
    rootRef.current?.focus({ preventScroll: true })

    commitValue(raw)
  }

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (disabled || !draggingRef.current || pointerIdRef.current !== event.pointerId) return

    const raw = valueFromPointer(event)
    if (raw !== null) commitValue(raw)
  }

  const endDrag = (event: PointerEvent<HTMLSpanElement>) => {
    if (pointerIdRef.current !== event.pointerId) return

    draggingRef.current = false
    pointerIdRef.current = null

    const track = trackRef.current
    if (track && typeof track.hasPointerCapture === 'function' && track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId)
    }
  }

  const handleStarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault()
        commitValue(current + step)
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault()
        commitValue(current - step)
        break
      case 'Home':
        event.preventDefault()
        commitValue(min)
        break
      case 'End':
        event.preventDefault()
        commitValue(max)
        break
      default:
        break
    }
  }

  const cssVariables: SliderCssVariables = {
    '--star-slider-ratio': String(ratio),
    '--star-slider-rail-clip': RAIL_CLIP_PATH,
    '--star-slider-thumb-clip': THUMB_CLIP_PATH,
  }

  return (
    <div
      {...rest}
      ref={mergeRefs(rootRef, ref)}
      role="slider"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={formatNumber(current)}
      aria-orientation="horizontal"
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      className={classNames(styles['star-slider'], disabled && styles['is-disabled'], className)}
      style={{ ...cssVariables, ...style }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // A consumer that already handled the key (say, a roving tabindex)
        // keeps the wheel; the slider only answers keys it owns.
        if (!event.defaultPrevented) handleStarKeyDown(event)
      }}
    >
      {/* One `clip-path` can only cut one outline, so the focus halo, the rail
          ring, the groove, the fill, and the thumb are separate layers sharing
          polygons — the same trick Input uses for its field. */}
      <span
        ref={trackRef}
        className={styles['star-slider__track']}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className={styles['star-slider__glow']} aria-hidden />
        <span className={styles['star-slider__rail']} aria-hidden />
        <span className={styles['star-slider__groove']} aria-hidden />
        <span className={styles['star-slider__filling']} aria-hidden />
        <span className={styles['star-slider__thumb']} aria-hidden />
      </span>
      {showValue ? (
        <span className={styles['star-slider__value']} aria-hidden>
          {formatNumber(current)}
        </span>
      ) : null}
    </div>
  )
}

const StarSliderWithRef = forwardRef<HTMLDivElement, StarSliderProps>(StarSlider)

export { StarSliderWithRef as StarSlider }
export default StarSliderWithRef
