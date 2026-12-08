import {
  forwardRef,
  Fragment,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { ChevronRight } from 'lucide-react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import styles from './Breadcrumb.module.scss'

/** One crumb of the trail; which way it leads decides how it renders. */
export interface StarBreadcrumbItem {
  /** The visible label of this waypoint. */
  title: ReactNode
  /**
   * Renders the crumb as a real `<a>`. The last crumb never takes one: it is
   * the page you are standing on, so a link back to itself would be a lie —
   * and a focus stop that does nothing.
   */
  href?: string
  /**
   * Renders the crumb as a `<button type="button">`, the way to wire a client
   * router without a URL. A middle crumb with neither `href` nor `onClick`
   * degrades to plain text, so a page that is not built yet never looks
   * clickable.
   */
  onClick?: () => void
  /**
   * Parks this crumb. Anchors drop their `href` — there is no native way to
   * disable a link, and `aria-disabled` alone would still let a keyboard user
   * follow it — while buttons get the native `disabled` and swallow clicks.
   */
  disabled?: boolean
}

export interface StarBreadcrumbProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The trail, in walking order. The last entry is the current page. */
  items: StarBreadcrumbItem[]
  /**
   * The knot between two crumbs. Defaults to a wooden pixel `›` (a 12px
   * `ChevronRight`) so the trail reads as one carved signpost rather than a
   * row of loose links.
   */
  separator?: ReactNode
  /**
   * Folds the middle crumbs behind one ellipsis once the trail outgrows this
   * count. The first and the last crumb always stay visible — the last one is
   * the page you are on — and the rest of the budget goes to the head, so
   * `maxItems={4}` shows three crumbs, the ellipsis, and the current page.
   * Clicking the ellipsis expands the full trail for good: re-folding a path
   * someone asked to see would only surprise them. Needs 3 or more to do
   * anything, because head, ellipsis, and tail already fill three slots.
   */
  maxItems?: number
  /** Text printed on the fold button. Defaults to a single-character `…`. */
  ellipsisText?: string
  /** Accessible name of the whole signpost, announced for `navigation`. */
  'aria-label'?: string
}

/**
 * Corner staircase of the signpost plate: 2 levels × 2px — the Alert/Tag
 * scale. A breadcrumb is a small control wearing the same material as them,
 * so it shares their corner rhythm.
 */
const BREADCRUMB_CORNER_STEPS = 2
const BREADCRUMB_CORNER_STEP = 2

const BREADCRUMB_CLIP_PATH = createSteppedRectClipPath(BREADCRUMB_CORNER_STEPS, BREADCRUMB_CORNER_STEP)

/** The default knot: a wooden pixel chevron sized to the 13px ink. */
const DEFAULT_SEPARATOR = <ChevronRight size={12} strokeWidth={3} aria-hidden />

/** The fold button stands in for the crumbs it hides. */
const ELLIPSIS_KEY = 'ellipsis'

type CrumbEntry = { kind: 'crumb'; item: StarBreadcrumbItem; index: number } | { kind: 'ellipsis' }

type BreadcrumbCssVariables = CSSProperties & {
  '--star-breadcrumb-clip': string
}

const renderCrumbLi = (item: StarBreadcrumbItem, isLast: boolean) => {
  const disabled = Boolean(item.disabled)

  const body = isLast ? (
    <span className={styles['star-breadcrumb__page']}>{item.title}</span>
  ) : item.href !== undefined ? (
    <a
      href={disabled ? undefined : item.href}
      aria-disabled={disabled || undefined}
      className={styles['star-breadcrumb__crumb']}
      onClick={disabled ? undefined : item.onClick}
    >
      {item.title}
    </a>
  ) : item.onClick !== undefined ? (
    <button
      type="button"
      className={styles['star-breadcrumb__crumb']}
      disabled={disabled}
      onClick={item.onClick}
    >
      {item.title}
    </button>
  ) : (
    <span className={styles['star-breadcrumb__crumb']} aria-disabled={disabled || undefined}>
      {item.title}
    </span>
  )

  return (
    <li
      role="listitem"
      aria-current={isLast ? 'page' : undefined}
      className={styles['star-breadcrumb__item']}
    >
      {body}
    </li>
  )
}

/**
 * Breadcrumb — a small parchment signpost nailed at the top of a page, the
 * path from the farm to Pierre's shop carved into it. Crumbs are separated by
 * wooden knots and every walkable crumb tints toward the primary green on
 * hover; the current page sits at the end as bold ink with
 * `aria-current="page"`, deliberately no longer a link. A trail that outgrows
 * `maxItems` folds its middle crumbs behind one clickable ellipsis, which
 * unfolds the whole path with a light fade.
 *
 * The trail is a real ordered list to screen readers: knots are pulled out of
 * the semantics with `role="none"`, and the crumb forms map to their native
 * elements — `href` to an anchor, `onClick` to a button, neither to text.
 */
function StarBreadcrumb(
  {
    items,
    separator,
    maxItems,
    ellipsisText = '…',
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  }: StarBreadcrumbProps,
  ref: ForwardedRef<HTMLElement>,
) {
  // One-way expansion, owned by the signpost itself: once unfolded, the trail
  // stays whole. There is no controlled form because re-folding is not a
  // state a page would ever want to force back onto a reader.
  const [expanded, setExpanded] = useState(false)

  const folding =
    maxItems !== undefined && maxItems >= 3 && !expanded && items.length > maxItems

  const entries: CrumbEntry[] = folding
    ? [
        ...items
          .slice(0, maxItems - 2)
          .map((item, index): CrumbEntry => ({ kind: 'crumb', item, index })),
        { kind: 'ellipsis' },
        {
          kind: 'crumb',
          item: items[items.length - 1],
          index: items.length - 1,
        },
      ]
    : items.map((item, index): CrumbEntry => ({ kind: 'crumb', item, index }))

  const cssVariables: BreadcrumbCssVariables = {
    '--star-breadcrumb-clip': BREADCRUMB_CLIP_PATH,
  }

  return (
    <nav
      {...rest}
      ref={ref}
      aria-label={ariaLabel}
      className={classNames(styles['star-breadcrumb'], className)}
      style={{ ...cssVariables, ...style }}
    >
      {/* Ring and fill are two layers sharing one staircase polygon — a single
          clip-path can only cut one outline (the Input/Card read). */}
      <span className={styles['star-breadcrumb__plate']} aria-hidden />
      <ol
        role="list"
        className={classNames(
          styles['star-breadcrumb__trail'],
          expanded && styles['is-expanded'],
        )}
      >
        {entries.map((entry, position) => (
          <Fragment
            key={entry.kind === 'ellipsis' ? ELLIPSIS_KEY : `crumb-${entry.index}`}
          >
            {position > 0 ? (
              // role="none" takes the knot out of the list semantics, so a
              // screen reader walks crumb, crumb, crumb — never "list item".
              <li
                role="none"
                aria-hidden
                className={styles['star-breadcrumb__separator']}
              >
                {separator ?? DEFAULT_SEPARATOR}
              </li>
            ) : null}
            {entry.kind === 'ellipsis' ? (
              <li role="listitem" className={styles['star-breadcrumb__item']}>
                <button
                  type="button"
                  className={classNames(
                    styles['star-breadcrumb__crumb'],
                    styles['star-breadcrumb__ellipsis'],
                  )}
                  onClick={() => setExpanded(true)}
                >
                  {ellipsisText}
                </button>
              </li>
            ) : (
              renderCrumbLi(entry.item, entry.index === items.length - 1)
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}

/**
 * The ref lands on the `nav` root, so a caller can scroll the signpost into
 * view or measure the trail it holds.
 */
const StarBreadcrumbWithRef = forwardRef<HTMLElement, StarBreadcrumbProps>(StarBreadcrumb)

export { StarBreadcrumbWithRef as StarBreadcrumb }
export default StarBreadcrumbWithRef
