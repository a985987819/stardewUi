import {
  forwardRef,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import styles from './Timeline.module.scss'

/** The paint on one fence post. */
export type StarTimelineTone = 'primary' | 'success' | 'warning' | 'danger' | 'muted'

/** Which side of the post line the copy hangs on. */
export type StarTimelineMode = 'left' | 'alternate'

export interface StarTimelineItem {
  /** Headline of the event, printed beside its post. */
  title: ReactNode
  /** Body copy under the headline. */
  content?: ReactNode
  /** Small annotation line — a date, a place, a status word. */
  meta?: ReactNode
  /**
   * The paint for this post: `primary` (farm green), `success` (harvest
   * gold), `warning` (honey), `danger` (terracotta), `muted` (bare wood).
   * Pure display — the tone recolours the node, it gates nothing.
   */
  tone?: StarTimelineTone
  /**
   * A mark carved into the node face, replacing the blank stepped dot. Keep
   * it around 12px so it stays inside the post.
   */
  icon?: ReactNode
}

export interface StarTimelineProps
  extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** The events, in the order they line up along the fence. */
  items: StarTimelineItem[]
  /**
   * Hangs one dashed, undated post at the end — work still unscheduled, a
   * story still unwritten. The stretch of rail running into it turns dashed
   * too, so the fence visibly runs out. Leave it out for a trail that simply
   * ends at its last event.
   */
  pending?: ReactNode
  /**
   * Which side of the rail the copy hangs on. `left` keeps every entry in one
   * column, the plain read; `alternate` staggers entries left and right of
   * the rail, the way a two-column fence report does.
   */
  mode?: StarTimelineMode
  /** Accessible name of the whole fence, announced for the `list` role. */
  'aria-label'?: string
}

/**
 * Corner staircase of every post: the Alert/Tag scale, 2 levels × 2px. A node
 * is a 22px post face — the 3px cut that Slider's thumb needs would eat a
 * third of anything smaller.
 */
const NODE_CORNER_STEPS = 2
const NODE_CORNER_STEP = 2

const NODE_CLIP_PATH = createSteppedRectClipPath(NODE_CORNER_STEPS, NODE_CORNER_STEP)

type TimelineCssVariables = CSSProperties & {
  '--star-timeline-node-clip': string
}

/**
 * Timeline — a fence of wooden posts with one event pinned per post. Each
 * node is a stepped pixel post: its ring and glyph wear the item's tone
 * (farm green, harvest gold, honey, terracotta, or bare wood), and the rail
 * between two posts is solid wood — turning to pixel dashes only where the
 * fence runs into the dashed pending post. `alternate` staggers the entries
 * either side of the rail.
 *
 * The trail is a plain ordered list to screen readers; every post carries its
 * ordinal (and tone, when one is painted) on the node, since the dot is the
 * only marker the rail has.
 */
function StarTimeline(
  {
    items,
    pending,
    mode = 'left',
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  }: StarTimelineProps,
  ref: ForwardedRef<HTMLOListElement>,
) {
  const hasPending = pending !== undefined && pending !== null

  const cssVariables: TimelineCssVariables = {
    '--star-timeline-node-clip': NODE_CLIP_PATH,
  }

  return (
    <ol
      {...rest}
      ref={ref}
      role="list"
      aria-label={ariaLabel}
      className={classNames(
        styles['star-timeline'],
        mode === 'alternate' && styles['star-timeline--alternate'],
        className,
      )}
      style={{ ...cssVariables, ...style }}
    >
      {items.map((item, index) => {
        const tone = item.tone ?? 'primary'
        const last = index === items.length - 1
        // The rail into the pending post is the one stretch that stays dashes.
        const dashedTail = hasPending && last

        return (
          <li
            key={index}
            role="listitem"
            data-tone={tone}
            className={classNames(
              styles['star-timeline__item'],
              styles[`star-timeline__item--${tone}`],
            )}
          >
            {/* The post: ring and face are two layers sharing one staircase
                polygon — a single clip can only cut one outline. */}
            <span
              className={styles['star-timeline__node']}
              role="img"
              aria-label={item.tone ? `${index + 1} ${item.tone}` : `${index + 1}`}
            >
              <span className={styles['star-timeline__node-face']} aria-hidden />
              {item.icon ? (
                <span className={styles['star-timeline__node-glyph']} aria-hidden>
                  {item.icon}
                </span>
              ) : null}
            </span>
            <div className={styles['star-timeline__label']}>
              <div className={styles['star-timeline__title']}>{item.title}</div>
              {item.meta ? (
                <div className={styles['star-timeline__meta']}>{item.meta}</div>
              ) : null}
              {item.content ? (
                <div className={styles['star-timeline__content']}>{item.content}</div>
              ) : null}
            </div>
            {/* The stretch of rail this post owns, running to the next one. */}
            {!last || hasPending ? (
              <span
                aria-hidden
                className={classNames(
                  styles['star-timeline__tail'],
                  dashedTail && styles['star-timeline__tail--dashed'],
                )}
              />
            ) : null}
          </li>
        )
      })}
      {hasPending ? (
        <li
          role="listitem"
          className={classNames(
            styles['star-timeline__item'],
            styles['star-timeline__item--pending'],
          )}
        >
          {/* The undated post: a hollow, dashed face — nothing has happened
              on it yet, so it carries no ordinal either. */}
          <span className={styles['star-timeline__node']} aria-hidden>
            <span className={styles['star-timeline__node-face']} aria-hidden />
          </span>
          <div
            className={classNames(
              styles['star-timeline__label'],
              styles['star-timeline__label--pending'],
            )}
          >
            {pending}
          </div>
        </li>
      ) : null}
    </ol>
  )
}

/**
 * The ref lands on the list root, so a caller can scroll the fence into view
 * or measure the trail it holds.
 */
const StarTimelineWithRef = forwardRef<HTMLOListElement, StarTimelineProps>(StarTimeline)

export { StarTimelineWithRef as StarTimeline }
export default StarTimelineWithRef
