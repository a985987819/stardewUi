import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import {
  classNames,
  flipBubblePlacement,
  resolveBubblePlacement,
  WOOD_PANEL_THEME,
  type BubblePlacement,
} from '../../utils'
import { createInsetSteppedRectClipPath } from '../../utils/pixelCorners'
import StarNineSliceButton, { type StarNineSliceButtonProps } from './NineSliceButton'
import { useFocusTrap } from './useFocusTrap'
import type { PopupPlacement } from './Popup'
import styles from './Popconfirm.module.scss'

/** Where the bubble parks relative to the trigger; the same 12 slots as Popup. */
export type StarPopconfirmPlacement = PopupPlacement

export interface StarPopconfirmProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The question the bubble asks — also its accessible name. Required. */
  title: ReactNode
  /** Secondary line under the question — the "why you are being asked". */
  description?: ReactNode
  /** Controlled visibility; leave undefined to let the bubble own it. */
  open?: boolean
  /** Starting visibility for the uncontrolled mode. */
  defaultOpen?: boolean
  /** Called whenever the bubble wants to change visibility (open, confirm, cancel, Esc, outside click). */
  onOpenChange?: (open: boolean) => void
  /** Fired by the confirm key, right before the bubble closes. */
  onConfirm?: () => void
  /** Fired by the cancel key and by Escape, right before the bubble closes. */
  onCancel?: () => void
  /** Label of the confirm key. Defaults to `'Confirm'`; pass a localized string. */
  okText?: string
  /** Label of the cancel key. Defaults to `'Cancel'`; pass a localized string. */
  cancelText?: string
  /** Extra props merged onto the confirm key (e.g. `loading` for async confirms). */
  okButtonProps?: Omit<StarNineSliceButtonProps, 'children'>
  /** Extra props merged onto the cancel key. */
  cancelButtonProps?: Omit<StarNineSliceButtonProps, 'children'>
  /** Repaints the frame and the confirm key in the danger terracotta, for "chop the tree" confirms. */
  danger?: boolean
  /** Which side of the trigger the bubble parks on. */
  placement?: StarPopconfirmPlacement
  /** Parks the whole thing: the trigger stops raising the bubble. */
  disabled?: boolean
  /** The trigger element. Its own `onClick` still runs before the bubble toggles. */
  children: ReactNode
}

/**
 * Frame geometry of the bubble — the Popup panel's own drawing, reused layer
 * for layer: a dark border ring, a lit bevel ring one step inside, then the
 * parchment surface, all clipped by the house-style staircase-corner polygon
 * (2 steps × 4px, set from here). Ring thicknesses live in
 * `Popconfirm.module.scss` (4px ring + 4px bevel).
 */
const PANEL_STEPS = 2
const PANEL_STEP = 4

/**
 * Pixel triangle arrow poking out of the side facing the trigger — the same
 * 16×16 stepped wedge Popup raises, so the two bubbles read as one family.
 */
const ARROW_SIZE = 16
/** How far the arrow protrudes beyond the panel edge. */
const ARROW_OUT = 12
/** Visual gap between trigger and bubble before the arrow reaches across it. */
const BUBBLE_OFFSET = 12

const PANEL_CLIP_PATH = createInsetSteppedRectClipPath(PANEL_STEPS, PANEL_STEP)

// 16×16 stepped triangle polygons, keyed by the edge the arrow sits on. The
// hypotenuses stair down in 2px runs so the arrow reads as pixel art — the
// same polygons Popup carves its arrow with.
const ARROW_CLIP_PATHS = {
  top: 'polygon(0px 16px, 16px 16px, 16px 12px, 14px 12px, 14px 8px, 12px 8px, 12px 4px, 10px 4px, 10px 0px, 6px 0px, 6px 4px, 4px 4px, 4px 8px, 2px 8px, 2px 12px, 0px 12px)',
  bottom: 'polygon(0px 0px, 16px 0px, 16px 4px, 14px 4px, 14px 8px, 12px 8px, 12px 12px, 10px 12px, 10px 16px, 6px 16px, 6px 12px, 4px 12px, 4px 8px, 2px 8px, 2px 4px, 0px 4px)',
  left: 'polygon(16px 0px, 16px 16px, 12px 16px, 12px 14px, 8px 14px, 8px 12px, 4px 12px, 4px 10px, 0px 10px, 0px 6px, 4px 6px, 4px 4px, 8px 4px, 8px 2px, 12px 2px, 12px 0px)',
  right: 'polygon(0px 0px, 0px 16px, 4px 16px, 4px 14px, 8px 14px, 8px 12px, 12px 12px, 12px 10px, 16px 10px, 16px 6px, 12px 6px, 12px 4px, 8px 4px, 8px 2px, 4px 2px, 4px 0px)',
} as const

const panelCssVariables = {
  '--wood-panel-border': WOOD_PANEL_THEME.border,
  '--wood-panel-frame': WOOD_PANEL_THEME.frame,
  '--wood-panel-surface': WOOD_PANEL_THEME.surface,
  '--wood-panel-text': WOOD_PANEL_THEME.text,
  '--wood-panel-text-secondary': WOOD_PANEL_THEME.textSecondary,
  '--wood-panel-title-shadow': WOOD_PANEL_THEME.titleShadow,
  '--wood-panel-divider': WOOD_PANEL_THEME.divider,
} as CSSProperties

const getBubblePositionStyle = (placement: StarPopconfirmPlacement, offset: number): CSSProperties => {
  switch (placement) {
    case 'top-start':
      return { bottom: `calc(100% + ${offset}px)`, left: 0 }
    case 'top':
      return { bottom: `calc(100% + ${offset}px)`, left: '50%', transform: 'translateX(-50%)' }
    case 'top-end':
      return { bottom: `calc(100% + ${offset}px)`, right: 0 }
    case 'right-start':
      return { left: `calc(100% + ${offset}px)`, top: 0 }
    case 'right':
      return { left: `calc(100% + ${offset}px)`, top: '50%', transform: 'translateY(-50%)' }
    case 'right-end':
      return { left: `calc(100% + ${offset}px)`, bottom: 0 }
    case 'bottom-start':
      return { top: `calc(100% + ${offset}px)`, left: 0 }
    case 'bottom':
      return { top: `calc(100% + ${offset}px)`, left: '50%', transform: 'translateX(-50%)' }
    case 'bottom-end':
      return { top: `calc(100% + ${offset}px)`, right: 0 }
    case 'left-start':
      return { right: `calc(100% + ${offset}px)`, top: 0 }
    case 'left':
      return { right: `calc(100% + ${offset}px)`, top: '50%', transform: 'translateY(-50%)' }
    case 'left-end':
      return { right: `calc(100% + ${offset}px)`, bottom: 0 }
    default:
      return {}
  }
}

/** Position of the arrow along the edge facing the trigger (same layout as Popup's). */
const getArrowStyle = (bubblePlacement: BubblePlacement): CSSProperties => {
  const { side, align } = resolveBubblePlacement(bubblePlacement)
  const inset = 16
  const style: CSSProperties = { width: ARROW_SIZE, height: ARROW_SIZE }

  switch (side) {
    case 'top':
      style.top = -ARROW_OUT
      if (align === 'start') style.left = inset
      else if (align === 'end') style.right = inset
      else {
        style.left = '50%'
        style.transform = 'translateX(-50%)'
      }
      break
    case 'bottom':
      style.bottom = -ARROW_OUT
      if (align === 'start') style.left = inset
      else if (align === 'end') style.right = inset
      else {
        style.left = '50%'
        style.transform = 'translateX(-50%)'
      }
      break
    case 'left':
      style.left = -ARROW_OUT
      if (align === 'start') style.top = inset
      else if (align === 'end') style.bottom = inset
      else {
        style.top = '50%'
        style.transform = 'translateY(-50%)'
      }
      break
    case 'right':
      style.right = -ARROW_OUT
      if (align === 'start') style.top = inset
      else if (align === 'end') style.bottom = inset
      else {
        style.top = '50%'
        style.transform = 'translateY(-50%)'
      }
      break
    default:
      style.display = 'none'
  }

  return style
}

type PopconfirmCssVariables = CSSProperties & {
  '--wood-panel-border': string
  '--wood-panel-frame': string
}

/**
 * Popconfirm — Popup's parchment bubble carrying a question and two keys. A
 * click on the trigger raises a small stepped-corner plate anchored beside it:
 * a bold ink question, an optional secondary reason, and a cancel / confirm
 * pair parked at the right edge. Confirming and cancelling both stay on the
 * page — no dialog to build, no route to leave.
 *
 * It is composed independently of `StarPopup` rather than on top of it, for
 * three things the popup's public API cannot carry: the bubble must own a ref
 * for the shared focus trap (focus lands on the confirm key while open and
 * walks back to the trigger on close), the panel must be named
 * (`role="alertdialog"` + the title as its accessible name), and the confirm
 * key needs the button's `loading` for async flows.
 *
 * `danger` repaints ring, bevel and confirm key in the danger terracotta for
 * the confirms that hurt — chopping the old tree, demolishing the coop.
 */
function StarPopconfirm(
  {
    title,
    description,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onConfirm,
    onCancel,
    okText = 'Confirm',
    cancelText = 'Cancel',
    okButtonProps,
    cancelButtonProps,
    danger = false,
    placement = 'top',
    disabled = false,
    children,
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  }: StarPopconfirmProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  // Uncontrolled support, the same `prop ?? internal` shape as Popup.
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : internalOpen

  const containerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const okButtonRef = useRef<HTMLButtonElement>(null)
  const bubbleId = `star-popconfirm-${useId()}`
  const titleId = `${bubbleId}-title`

  // Focus management shared with Dialog / Drawer / Alert. While the bubble is
  // open, focus starts on the confirm key (the action the question is about)
  // and Tab is kept inside the panel; when it closes, focus walks back to the
  // trigger. No `aria-modal` is declared — an anchored bubble leaves the page
  // visible behind it — so the trap is containment, not a modal promise.
  useFocusTrap(panelRef, { active: open, initialFocus: okButtonRef })

  const setOpen = useCallback(
    (next: boolean) => {
      if (isControlled) {
        onOpenChange?.(next)
        return
      }

      setInternalOpen(next)
    },
    [isControlled, onOpenChange],
  )

  const handleConfirm = useCallback(() => {
    onConfirm?.()
    setOpen(false)
  }, [onConfirm, setOpen])

  // The cancel key and Escape share one path: giving up on the question is a
  // cancel, and the caller gets the same signal either way.
  const handleCancel = useCallback(() => {
    onCancel?.()
    setOpen(false)
  }, [onCancel, setOpen])

  // A click anywhere outside the bubble (and outside the trigger) dismisses it
  // without firing onConfirm/onCancel — walking away is not an answer.
  useEffect(() => {
    if (!open) return undefined

    const handleDocClick = (event: globalThis.MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('click', handleDocClick)
    return () => document.removeEventListener('click', handleDocClick)
  }, [open, setOpen])

  // Escape cancels. The listener lives on the window: focus sits on the confirm
  // key inside the bubble, but the shortcut must work regardless of where the
  // user has parked focus while the question is up.
  useEffect(() => {
    if (!open) return undefined

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') handleCancel()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleCancel, open])

  // The trigger is the caller's element, borrowed for one toggle. Its own
  // `onClick` runs first; a `disabled` prop parks the whole interaction, so
  // nothing — not even the caller's own handler — fires on a parked trigger.
  const handleTriggerClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (disabled || event.defaultPrevented) return
      if (isValidElement(children)) {
        (children.props as HTMLAttributes<HTMLElement>).onClick?.(event)
      }
      setOpen(!open)
    },
    [children, disabled, open, setOpen],
  )

  const triggerAria = {
    'aria-expanded': open,
    'aria-haspopup': 'dialog',
    'aria-controls': open ? bubbleId : undefined,
    'aria-disabled': disabled || undefined,
    onClick: handleTriggerClick,
  } as const

  const trigger = isValidElement(children) ? (
    cloneElement(children as ReactElement<HTMLAttributes<HTMLElement>>, triggerAria)
  ) : (
    <button
      type="button"
      className={styles['star-popconfirm__trigger-fallback']}
      {...triggerAria}
    >
      {children}
    </button>
  )

  const bubblePlacement = flipBubblePlacement(placement)
  const arrowSide = resolveBubblePlacement(bubblePlacement).side
  const arrowClip = arrowSide ? ARROW_CLIP_PATHS[arrowSide] : undefined

  // Same offset arithmetic as Popup: the arrow protrudes out of the panel's
  // box, so it is added back so the tip lands at the visual gap.
  const bubbleWrapStyle = {
    ...getBubblePositionStyle(placement, BUBBLE_OFFSET + ARROW_OUT),
    ...panelCssVariables,
    ...(danger
      ? ({
          '--wood-panel-border': 'var(--color-danger)',
          '--wood-panel-frame': 'color-mix(in srgb, var(--color-danger) 45%, var(--star-raw-hex-fff2d5))',
        } as PopconfirmCssVariables)
      : null),
  } as CSSProperties

  return (
    <div
      {...rest}
      ref={ref}
      className={classNames(
        styles['star-popconfirm'],
        danger && styles['star-popconfirm--danger'],
        className,
      )}
      style={style}
    >
      {trigger}
      {open ? (
        <div className={styles['star-popconfirm__bubble-wrap']} style={bubbleWrapStyle}>
          {arrowClip ? (
            <div
              aria-hidden
              className={styles['star-popconfirm__arrow-host']}
              style={getArrowStyle(bubblePlacement)}
            >
              <span
                aria-hidden
                className={styles['star-popconfirm__arrow']}
                style={{ clipPath: arrowClip }}
              />
            </div>
          ) : null}
          <div
            id={bubbleId}
            ref={panelRef}
            role="alertdialog"
            aria-labelledby={ariaLabel ? undefined : titleId}
            aria-label={ariaLabel ?? (typeof title === 'string' ? title : undefined)}
            tabIndex={-1}
            className={styles['star-popconfirm__panel']}
            style={{ clipPath: PANEL_CLIP_PATH }}
          >
            <span
              aria-hidden
              className={styles['star-popconfirm__bevel']}
              style={{ clipPath: PANEL_CLIP_PATH }}
            />
            <div
              className={styles['star-popconfirm__surface']}
              style={{ clipPath: PANEL_CLIP_PATH }}
            >
              <div id={titleId} className={styles['star-popconfirm__title']}>
                {title}
              </div>
              {description ? (
                <div className={styles['star-popconfirm__description']}>{description}</div>
              ) : null}
              <div className={styles['star-popconfirm__actions']}>
                <StarNineSliceButton
                  type="button"
                  size="small"
                  variant="concise"
                  {...cancelButtonProps}
                  onClick={(event) => {
                    cancelButtonProps?.onClick?.(event)
                    handleCancel()
                  }}
                >
                  {cancelText}
                </StarNineSliceButton>
                <StarNineSliceButton
                  ref={okButtonRef}
                  type="button"
                  size="small"
                  variant={danger ? 'danger' : 'primary'}
                  {...okButtonProps}
                  onClick={(event) => {
                    okButtonProps?.onClick?.(event)
                    handleConfirm()
                  }}
                >
                  {okText}
                </StarNineSliceButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/**
 * The ref lands on the positioning root that wraps the trigger, so a caller
 * can measure or offset the whole trigger-plus-bubble unit.
 */
const StarPopconfirmWithRef = forwardRef<HTMLDivElement, StarPopconfirmProps>(StarPopconfirm)

export { StarPopconfirmWithRef as StarPopconfirm }
export default StarPopconfirmWithRef
