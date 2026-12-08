import { forwardRef, type CSSProperties, type ForwardedRef, type HTMLAttributes, type ReactNode } from 'react'
import { classNames } from '../../utils/classNames'
import {
  CARD_DEFAULT_SURFACE_COLOR,
  deriveCardLightingFromSurface,
  toNightSurface,
} from '../../utils/cardLighting'
import { useTheme } from '../../theme'
import styles from './Card.module.scss'

/**
 * Preset **body** colours. `color` is the swatch the user sees most, and
 * `deriveCardLightingFromSurface` derives the frame, stripes and directional
 * light from it — so these are surfaces, not frame seeds.
 */
const CARD_SURFACE_COLORS = {
  'night-village': '#774b62',
  'forest-farm': '#82b651',
  'wooden-cabin': '#d36c2a',
  'lake-night': '#4988c3',
  'flower-festival': '#bd7e99',
  'mine-starry': '#6a7dc9',
  farmland: '#cc7f47',
  'orchard-grass': '#6aa545',
  'workshop-ore': '#6b7e90',
  'night-celebration': '#3d56ce',
} as const

export type CardColor = keyof typeof CARD_SURFACE_COLORS

/** @deprecated The union was the ambiguity itself. Use `CardColor` for a preset, `string` for a CSS colour. */
export type CardThemeColor = CardColor | string

export interface StarCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode
  children: ReactNode
  variant?: 'default' | 'outlined' | 'elevated'
  size?: 'small' | 'medium' | 'large'
  /**
   * Card body colour, as any CSS colour.
   *
   * This used to take a preset name *or* a CSS colour, which made it the one
   * prop in the library that meant two different things: `<Tag color="green">`
   * resolved a preset while `<Card color="green">` handed the string to a canvas
   * colour parser, and `green` is not a CSS colour, so the same word silently
   * produced two different results. `color` is a CSS colour everywhere now.
   */
  color?: string
  /** Named body surface, for the palettes the sprite set ships with. */
  surface?: CardColor
  headerExtra?: ReactNode
  footer?: ReactNode
  hoverable?: boolean
  showTitle?: boolean
  /**
   * Heading level for the title row. Defaults to `3`.
   *
   * A card is not always a sub-sub-section: on a page whose main heading is an
   * `h2`, a hard-coded `h3` in every card either skips a level or lies about
   * the outline. Pass the level that matches where the card actually sits.
   */
  headingLevel?: 2 | 3 | 4 | 5
}

function StarCardImpl({
  title,
  children,
  variant = 'default',
  size = 'medium',
  color,
  surface,
  className = '',
  headerExtra,
  footer,
  hoverable = false,
  showTitle = false,
  headingLevel = 3,
  onClick,
  style,
  ...rest
}: StarCardProps, ref: ForwardedRef<HTMLDivElement>) {
  const hasTitle = showTitle && Boolean(title)
  const Heading = `h${headingLevel}` as 'h3'
  // `surface` names a shipped palette; `color` is a raw CSS colour. The named
  // one wins when both are given, because it is the more specific request. In
  // night mode the surface sinks to a dark walnut of the same hue first, so the
  // derivation's dark-surface branch produces cream text on its own.
  const { resolvedTheme } = useTheme()
  const surfaceColor = (surface && CARD_SURFACE_COLORS[surface]) ?? color ?? CARD_DEFAULT_SURFACE_COLOR
  const palette = deriveCardLightingFromSurface(
    resolvedTheme === 'dark' ? toNightSurface(surfaceColor) : surfaceColor
  )
  const cardStyle = {
    ...style,
    '--card-bg': palette.background,
    '--card-bg-light': palette.backgroundLight,
    '--card-bg-dark': palette.backgroundDark,
    '--card-border': palette.border,
    '--card-border-dark': palette.borderDark,
    '--card-border-light': palette.borderLight,
    '--card-inner-border': palette.innerBorder,
    '--card-border-highlight': palette.borderHighlight,
    '--card-border-inner-shadow': palette.borderInnerShadow,
    '--card-border-outer-glow': palette.borderOuterGlow,
    '--card-outer-shadow': palette.outerShadow,
    '--card-outer-shadow-hover': palette.outerShadowHover,
    '--card-outer-shadow-active': palette.outerShadowActive,
    '--card-inner-glow': palette.innerGlow,
    '--card-text': palette.text,
    '--card-text-secondary': palette.textSecondary,
    '--card-section-bg': palette.sectionBackground,
    // Legacy aliases, kept so inline styles written against the old variable
    // names keep working.
    '--card-top-highlight': palette.topHighlight,
    '--card-right-edge-shadow': palette.rightEdgeShadow,
    '--card-divider-shadow': palette.dividerShadow,
    '--card-title-text-shadow': palette.titleTextShadow,
    '--card-header-stripe-1': palette.headerStripes[0],
    '--card-header-stripe-2': palette.headerStripes[1],
    '--card-header-stripe-3': palette.headerStripes[2],
    '--card-header-stripe-4': palette.headerStripes[3],
    '--card-body-stripe-1': palette.bodyStripes[0],
    '--card-body-stripe-2': palette.bodyStripes[1],
    '--card-body-stripe-3': palette.bodyStripes[2],
    '--card-body-stripe-4': palette.bodyStripes[3],
    '--card-body-stripe-5': palette.bodyStripes[4],
    '--card-body-stripe-6': palette.bodyStripes[5],
    '--card-body-stripe-7': palette.bodyStripes[6],
    '--card-body-stripe-8': palette.bodyStripes[7],
    '--card-footer-top': palette.footerTop,
    '--card-footer-bottom': palette.footerBottom,
    '--card-footer-border': palette.footerBorder,
    '--card-image-divider': palette.imageDivider,
    '--card-body-top-glow': palette.bodyTopGlow,
    '--card-body-bottom-shadow': palette.bodyBottomShadow,
    '--card-body-right-shadow': palette.bodyRightShadow,
    '--card-body-left-glow': palette.bodyLeftGlow,
  } as CSSProperties

  const cardClass = classNames(
    styles['stardew-card'],
    styles[`stardew-card--${variant}`],
    styles[`stardew-card--${size}`],
    hasTitle && styles['stardew-card--with-title'],
    hoverable && styles['stardew-card--hoverable'],
    onClick && styles['stardew-card--clickable'],
    className
  )

  return (
    <div {...rest} ref={ref} className={cardClass} style={cardStyle} onClick={onClick}>
      <span className={styles['stardew-card__frame']} aria-hidden />
      {hasTitle ? (
        <div data-slot="card-header" className={styles['stardew-card__header']}>
          <Heading className={styles['stardew-card__title']}>{title}</Heading>
          {headerExtra ? <div className={styles['stardew-card__extra']}>{headerExtra}</div> : null}
        </div>
      ) : null}
      <div className={styles['stardew-card__body']}>
        <span
          data-slot="card-body-overlay"
          aria-hidden
          className={styles['stardew-card__body-overlay']}
          style={{
            boxShadow: `inset 0 1px 0 var(--card-body-top-glow), inset 2px 0 0 var(--card-body-left-glow), inset -4px 0 0 var(--card-body-right-shadow), inset 0 -3px 0 var(--card-body-bottom-shadow)`,
          }}
        />
        <div className={styles['stardew-card__body-content']}>{children}</div>
      </div>
      {footer ? <div className={styles['stardew-card__footer']}>{footer}</div> : null}
    </div>
  )
}

interface StarCardImageProps {
  src: string
  alt: string
  className?: string
}

function StarCardImage({ src, alt, className = '' }: StarCardImageProps) {
  return (
    <div className={classNames(styles['stardew-card__image'], className)}>
      <img src={src} alt={alt} />
    </div>
  )
}

interface StarCardMetaProps {
  title?: string
  description?: string
  className?: string
}

function StarCardMeta({ title, description, className = '' }: StarCardMetaProps) {
  return (
    <div className={classNames(styles['stardew-card__meta'], className)}>
      {title ? <h4 className={styles['stardew-card__meta-title']}>{title}</h4> : null}
      {description ? <p className={styles['stardew-card__meta-desc']}>{description}</p> : null}
    </div>
  )
}

const StarCardMounted = forwardRef<HTMLDivElement, StarCardProps>(StarCardImpl)
// `Card.Image` / `Card.Meta` stay available as statics for the nested-usage
// style, while `forwardRef` gives the card a DOM handle of its own.
const StarCard = StarCardMounted as typeof StarCardMounted & {
  Image: typeof StarCardImage
  Meta: typeof StarCardMeta
}

StarCard.Image = StarCardImage
StarCard.Meta = StarCardMeta

export { StarCard, StarCardImage, StarCardMeta }
export default StarCard
