import {
  forwardRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { Check, X } from 'lucide-react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import styles from './Steps.module.scss'

/** The state one signpost is parked in. */
export type StarStepStatus = 'finish' | 'process' | 'wait' | 'error'

/** Layout of the trail. */
export type StarStepsDirection = 'horizontal' | 'vertical'

export interface StarStepItem {
  /** Title printed on the signpost. */
  title: ReactNode
  /** Smaller line under the title — what happens at this step. */
  description?: ReactNode
  /**
   * Forces this step's state, overriding the position derived from `current`.
   * A run that failed halfway can pin the broken step to `error` while the
   * flow still points further down the road.
   */
  status?: StarStepStatus
}

export interface StarStepsProps
  extends Omit<HTMLAttributes<HTMLOListElement>, 'onChange' | 'children'> {
  /** The signposts, in walking order. */
  items: StarStepItem[]
  /**
   * Controlled index of the step the trail currently points at. Steps before
   * it read as finished, the step itself as current, the ones after as
   * waiting. Leave it out to let the trail own its state.
   */
  current?: number
  /** Starting index for the uncontrolled mode. */
  defaultCurrent?: number
  /**
   * Passing this makes every signpost clickable and turns the trail into a
   * navigator: clicking a step reports its index. A click on the step that is
   * already current stays silent, so calls always mean "the plan moved".
   * Without this prop the trail is a pure display and nothing is clickable.
   */
  onChange?: (current: number) => void
  /** A row of signposts by default; `vertical` stacks the trail. */
  direction?: StarStepsDirection
  /**
   * The semantic mood of the current step: `process` (working, green) or
   * `error` (failed, red ×). This is the whole trail's read of "where we
   * are" — an item can still be pinned per-step with `items[].status`.
   */
  status?: 'process' | 'error'
  /** Accessible name of the trail, announced for the `list` role. */
  'aria-label'?: string
}

/**
 * Corner staircase of every signpost node: the Alert/Tag scale, 2 levels ×
 * 2px. A node is a 26px square — a 3px cut would eat half its face, the same
 * arithmetic that gave Slider's thumb its own finer polygon.
 */
const NODE_CORNER_STEPS = 2
const NODE_CORNER_STEP = 2

const NODE_CLIP_PATH = createSteppedRectClipPath(NODE_CORNER_STEPS, NODE_CORNER_STEP)

const clampIndex = (raw: number, last: number) => Math.min(Math.max(raw, 0), Math.max(last, 0))

/**
 * A step's state: the caller may pin it per-item, otherwise position along
 * `current` decides — walked steps are finished, the current one wears the
 * trail's mood, and the road ahead waits.
 */
const resolveStatus = (
  index: number,
  item: StarStepItem,
  current: number,
  overall: 'process' | 'error',
): StarStepStatus => {
  if (item.status) return item.status
  if (index < current) return 'finish'
  if (index === current) return overall
  return 'wait'
}

type StepsCssVariables = CSSProperties & {
  '--star-steps-node-clip': string
}

/**
 * Steps — a row of wooden signposts nailed along the road, the community
 * center's donation checklist. Each node is a stepped pixel square: finished
 * posts carry a check carved in green, the current post is the lit one (or a
 * red × when the trail's mood is `error`), and the posts ahead keep their
 * numbers. Pixel-dashed stretches of path join the posts, and every stretch a
 * finished step owns is paved solid in the primary green.
 *
 * The trail is a plain ordered list to screen readers; the step you are on
 * carries `aria-current="step"`. Passing `onChange` turns the signposts into
 * waypoints a plan can be rewound to.
 */
function StarSteps(
  {
    items,
    current,
    defaultCurrent = 0,
    onChange,
    direction = 'horizontal',
    status = 'process',
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  }: StarStepsProps,
  ref: ForwardedRef<HTMLOListElement>,
) {
  // Uncontrolled support, same `prop ?? internal` shape as the input family.
  const [internalCurrent, setInternalCurrent] = useState(defaultCurrent)
  const currentProp = current ?? internalCurrent
  // An index past the last signpost is clamped, never rendered raw — the
  // trail always points at a real post.
  const currentStep = clampIndex(currentProp, items.length - 1)

  const clickable = typeof onChange === 'function'

  const jump = (index: number) => {
    // Sticky, like the radio family: a click on the current post is not a
    // move, so calls always mean "the plan moved".
    if (index === currentStep) return
    if (current === undefined) setInternalCurrent(index)
    onChange?.(index)
  }

  const cssVariables: StepsCssVariables = {
    '--star-steps-node-clip': NODE_CLIP_PATH,
  }

  return (
    <ol
      {...rest}
      ref={ref}
      role="list"
      aria-label={ariaLabel}
      className={classNames(
        styles['star-steps'],
        styles[`star-steps--${direction}`],
        className,
      )}
      style={{ ...cssVariables, ...style }}
    >
      {items.map((item, index) => {
        const stepStatus = resolveStatus(index, item, currentStep, status)
        const isCurrent = index === currentStep
        const last = index === items.length - 1
        // A finished node carves its check, a failed one its cross; the road
        // ahead still shows which post it leads to, by number.
        const glyph =
          stepStatus === 'finish' ? (
            <Check size={13} strokeWidth={3.5} aria-hidden />
          ) : stepStatus === 'error' ? (
            <X size={13} strokeWidth={3.5} aria-hidden />
          ) : (
            index + 1
          )

        const body = (
          <>
            {/* The signpost head: ring and face are two layers sharing one
                staircase polygon — a single clip can only cut one outline. */}
            <span className={styles['star-steps__node']} aria-hidden>
              <span className={styles['star-steps__node-face']} />
              <span className={styles['star-steps__node-glyph']}>{glyph}</span>
            </span>
            <span className={styles['star-steps__text']}>
              <span className={styles['star-steps__title']}>{item.title}</span>
              {item.description ? (
                <span className={styles['star-steps__desc']}>{item.description}</span>
              ) : null}
            </span>
          </>
        )

        return (
          <li
            key={index}
            role="listitem"
            aria-current={isCurrent ? 'step' : undefined}
            data-status={stepStatus}
            className={classNames(
              styles['star-steps__item'],
              styles[`star-steps__item--${stepStatus}`],
              clickable && styles['is-clickable'],
            )}
          >
            {clickable ? (
              <button
                type="button"
                className={styles['star-steps__hit']}
                onClick={() => jump(index)}
              >
                {body}
              </button>
            ) : (
              <div className={styles['star-steps__hit']}>{body}</div>
            )}
            {/* The stretch of path this post owns, running to the next one. */}
            {!last ? <span className={styles['star-steps__tail']} aria-hidden /> : null}
          </li>
        )
      })}
    </ol>
  )
}

/**
 * The ref lands on the list root. When the trail is clickable each step is a
 * button inside it, so keyboard users reach every waypoint in tab order.
 */
const StarStepsWithRef = forwardRef<HTMLOListElement, StarStepsProps>(StarSteps)

export { StarStepsWithRef as StarSteps }
export default StarStepsWithRef
