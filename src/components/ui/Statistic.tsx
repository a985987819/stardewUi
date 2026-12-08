import {
  forwardRef,
  useId,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { classNames } from '../../utils/classNames'
import { createSteppedRectClipPath } from '../../utils/pixelCorners'
import StarSkeleton from './Skeleton'
import styles from './Statistic.module.scss'

/** Ink of the digits: parchment ink, gold, green, or danger terracotta. */
export type StarStatisticTone = 'default' | 'gold' | 'primary' | 'danger'

export interface StarStatisticProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'prefix'> {
  /** The number (or a raw string like "∞") pinned in the plate. */
  value: number | string
  /** Fixed decimal places; the number is padded or trimmed to it. */
  precision?: number
  /** Small mark in front of the digits, e.g. the gold diamond. */
  prefix?: ReactNode
  /** Small unit after the digits, e.g. "G" for gold. */
  suffix?: ReactNode
  /** Caption row above the digits; doubles as the plate's accessible name. */
  title?: ReactNode
  /** Ink of the digits. `gold` for harvests, `danger` for spending, `primary` for targets. */
  tone?: StarStatisticTone
  /** Groups the integer part in thousands. On by default. */
  separator?: boolean
  /** Shows a Skeleton block where the digits will land. */
  loading?: boolean
  /** Accessible name of the plate, overriding the derived `title` text. */
  'aria-label'?: string
}

/**
 * Corner staircase of the plate: 2 levels × 2px — the Alert/Tag scale. A
 * statistic is a small self-lit plate, so it shares their corner rhythm.
 */
const STATISTIC_CORNER_STEPS = 2
const STATISTIC_CORNER_STEP = 2

const STATISTIC_CLIP_PATH = createSteppedRectClipPath(STATISTIC_CORNER_STEPS, STATISTIC_CORNER_STEP)

/**
 * Fixed-precision decimal string with optional thousands grouping. The digits
 * are formatted by hand rather than `toLocaleString` so both the zh and en
 * pages always read the same — commas, dot decimals, no locale surprises.
 */
const formatNumber = (value: number, precision: number | undefined, separator: boolean): string => {
  // Infinity and NaN pass through as their string form; grouping them is meaningless.
  if (!Number.isFinite(value)) return String(value)

  const fixed = precision !== undefined ? value.toFixed(precision) : String(value)
  if (!separator) return fixed

  const [integerPart, decimalPart] = fixed.split('.')
  const sign = integerPart.startsWith('-') ? '-' : ''
  const digits = sign ? integerPart.slice(1) : integerPart
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return decimalPart === undefined ? `${sign}${grouped}` : `${sign}${grouped}.${decimalPart}`
}

type StatisticCssVariables = CSSProperties & {
  '--star-statistic-clip': string
}

/**
 * Statistic — a stat plate nailed to the page, the ledger line above the
 * shipping bin: a caption on top, then the number itself in large pixel type,
 * flanked by a small prefix mark and unit. The plate is the same self-lit
 * parchment as the DisplayFrame family (stepped corners, a lit inner line, and
 * baked dark ink), so it stays readable on the night ground without its own
 * theme.
 *
 * `tone` re-inks the digits: gold for harvests and earnings, danger terracotta
 * for spending and losses, green for targets. Numbers are grouped in thousands
 * and padded to `precision`; a string `value` passes through untouched, which
 * is how "∞" and other non-numeric figures land on a plate. `loading` swaps
 * the digits for a Skeleton block while the ledger catches up.
 */
function StarStatistic(
  {
    value,
    precision,
    prefix,
    suffix,
    title,
    tone = 'default',
    separator = true,
    loading = false,
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  }: StarStatisticProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const titleId = `star-statistic-${useId()}`

  const displayValue =
    typeof value === 'string' ? value : formatNumber(value, precision, separator)

  const cssVariables: StatisticCssVariables = {
    '--star-statistic-clip': STATISTIC_CLIP_PATH,
  }

  return (
    <div
      {...rest}
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={title && !ariaLabel ? titleId : undefined}
      aria-busy={loading || undefined}
      className={classNames(
        styles['star-statistic'],
        styles[`star-statistic--${tone}`],
        className,
      )}
      style={{ ...cssVariables, ...style }}
    >
      {/* Ring and fill are two layers sharing one staircase polygon — a single
          clip-path can only cut one outline (the Alert/Breadcrumb read). */}
      <span aria-hidden className={styles['star-statistic__plate']} />
      <div className={styles['star-statistic__body']}>
        {title ? (
          <div id={titleId} className={styles['star-statistic__title']}>
            {title}
          </div>
        ) : null}
        {loading ? (
          <StarSkeleton
            loading
            rows={1}
            title={false}
            className={styles['star-statistic__skeleton']}
          />
        ) : (
          <div className={styles['star-statistic__value-row']}>
            {prefix ? (
              <span className={styles['star-statistic__prefix']}>{prefix}</span>
            ) : null}
            <span className={styles['star-statistic__value']}>{displayValue}</span>
            {suffix ? (
              <span className={styles['star-statistic__suffix']}>{suffix}</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * The ref lands on the plate root, so a caller can measure the plate or hang
 * tooltip positioning off it.
 */
const StarStatisticWithRef = forwardRef<HTMLDivElement, StarStatisticProps>(StarStatistic)

export { StarStatisticWithRef as StarStatistic }
export default StarStatisticWithRef
