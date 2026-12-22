import { forwardRef, type CSSProperties, type ForwardedRef, type HTMLAttributes, type ReactNode } from 'react'
import { classNames } from '../../utils/classNames'
import {
  CARD_DEFAULT_THEME_COLOR,
  createCardPalette,
  deriveCardLightingFromSurface,
  toNightSurface,
} from '../../utils/cardLighting'
import { useTheme } from '../../theme'
import styles from './Card.module.scss'

/**
 * Preset **base** colours. Each seed drives the stepped-corner pixel frame bands,
 * body, stripes, text and compatibility lighting variables through HSL.
 */
const CARD_BASE_COLORS = {
  'night-village': '#2f1e27',
  'forest-farm': '#48652c',
  'wooden-cabin': '#6f3a18',
  'lake-night': '#274d70',
  'flower-festival': '#82445f',
  'mine-starry': '#34458a',
  farmland: '#7a4824',
  'orchard-grass': '#355123',
  'workshop-ore': '#39434c',
  'night-celebration': '#202f76',
} as const

export type CardColor = keyof typeof CARD_BASE_COLORS

/** @deprecated The union was the ambiguity itself. Use `CardColor` for a preset, `string` for a hex base colour. */
export type CardThemeColor = CardColor | string

export interface StarCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode
  /** Secondary label shown below the title, such as an item category. */
  subtitle?: ReactNode
  children: ReactNode
  variant?: 'default' | 'outlined' | 'elevated'
  size?: 'small' | 'medium' | 'large'
  /**
   * The color prop accepts a hex base colour (#rgb or #rrggbb).
   *
   * It derives the pixel frame bands, light or dark body, stripes, ink and
   * compatibility lighting variables through the same HSL recipe.
   */
  color?: string
  /** Named base palette. When both props are set, `surface` wins. */
  surface?: CardColor
  /**
   * Exact visible body colour for consumers that already own a surface token.
   * Unlike `color`, this value is preserved; normal theming should use `color`.
   */
  bodyColor?: string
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
  subtitle,
  children,
  variant = 'default',
  size = 'medium',
  color,
  surface,
  bodyColor,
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
  // The preset (or custom `color`) is the base seed, not the painted body.
  // Day mode runs the original single-colour HSL derivation. Night mode keeps
  // that body hue and sinks it to walnut before re-deriving dark-surface light.
  const { resolvedTheme } = useTheme()
  const baseColor = (surface && CARD_BASE_COLORS[surface]) ?? color ?? CARD_DEFAULT_THEME_COLOR
  const dayPalette = createCardPalette(baseColor)
  const visibleBody = bodyColor ?? dayPalette.background
  const palette = resolvedTheme === 'dark'
    ? deriveCardLightingFromSurface(toNightSurface(visibleBody))
    : bodyColor
      ? deriveCardLightingFromSurface(bodyColor)
      : dayPalette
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
    hoverable && styles['stardew-card--hoverable'],
    onClick && styles['stardew-card--clickable'],
    className
  )

  return (
    <div {...rest} ref={ref} className={cardClass} style={cardStyle} onClick={onClick}>
      {hasTitle ? (
        <div data-slot="card-header" className={styles['stardew-card__header']}>
          <div className={styles['stardew-card__heading']}>
            <Heading className={styles['stardew-card__title']}>{title}</Heading>
            {subtitle ? <div className={styles['stardew-card__subtitle']}>{subtitle}</div> : null}
          </div>
          {headerExtra ? <div className={styles['stardew-card__extra']}>{headerExtra}</div> : null}
        </div>
      ) : null}
      <div className={styles['stardew-card__body']}>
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
