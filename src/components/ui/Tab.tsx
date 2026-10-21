import {
  forwardRef,
  useState,
  useRef,
  useEffect,
  useCallback,
  useId,
  useLayoutEffect,
  type ForwardedRef,
  type ReactNode,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { classNames } from '../../utils/classNames'
import styles from './Tab.module.scss'

export type TabPosition = 'top' | 'bottom'

export interface StarTabItem {
  key: string
  label: string
  icon?: ReactNode
  content: ReactNode
  activeStyle?: CSSProperties
  activeClassName?: string
  /** 选中时全局样式 - 应用于整个选项卡容器 */
  activeGlobalStyle?: CSSProperties
  /** 选中时全局类名 - 应用于整个选项卡容器 */
  activeGlobalClassName?: string
  disabled?: boolean
}

export interface StarTabProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items: StarTabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onChange?: (key: string) => void
  position?: TabPosition
  /**
   * 外接导航：选项卡条移到内容框外面，内容仍然留在带边框的框里。
   * 默认 `false` 时选项卡和内容同处一个框。与 `position` 正交：
   * `external` + `position="bottom"` 表示选项卡挂在内容框下方。
   */
  external?: boolean
}

const StarTab = forwardRef<HTMLDivElement, StarTabProps>(function StarTab({
  items,
  activeKey,
  defaultActiveKey,
  onChange,
  position = 'top',
  external = false,
  className,
  ...rest
}: StarTabProps, ref: ForwardedRef<HTMLDivElement>) {
  const [internalKey, setInternalKey] = useState(defaultActiveKey ?? items[0]?.key)
  const currentKey = activeKey ?? internalKey

  const navRef = useRef<HTMLDivElement>(null)
  const [indicatorStyle, setIndicatorStyle] = useState<CSSProperties>({})

  const tabIdPrefix = useId()
  const panelId = `${tabIdPrefix}-panel`
  const activeIndex = items.findIndex((item) => item.key === currentKey)
  const activeTabId = activeIndex >= 0 ? `${tabIdPrefix}-tab-${activeIndex}` : undefined

  const updateIndicator = useCallback(() => {
    const nav = navRef.current
    if (!nav) return

    const activeTab = nav.querySelector<HTMLElement>(`[data-tab-key="${currentKey}"]`)
    if (!activeTab) return

    const navRect = nav.getBoundingClientRect()
    const tabRect = activeTab.getBoundingClientRect()

    const offsetLeft = tabRect.left - navRect.left + nav.scrollLeft
    const width = tabRect.width

    setIndicatorStyle({
      transform: `translateX(${offsetLeft}px)`,
      width: `${width}px`,
    })
  }, [currentKey])

  useLayoutEffect(() => {
    updateIndicator()
  }, [updateIndicator])

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const observer = new ResizeObserver(() => {
      updateIndicator()
    })
    observer.observe(nav)
    return () => observer.disconnect()
  }, [updateIndicator])

  const handleSelect = (key: string, disabled?: boolean) => {
    if (disabled) return
    if (activeKey === undefined) {
      setInternalKey(key)
    }
    onChange?.(key)
  }

  const tabNodes = useRef<Array<HTMLButtonElement | null>>([])

  const enabledIndexes = items.reduce<number[]>((acc, item, index) => {
    if (!item.disabled) acc.push(index)
    return acc
  }, [])

  const focusTabAt = (index: number) => {
    const item = items[index]
    if (!item) return
    tabNodes.current[index]?.focus()
    handleSelect(item.key, item.disabled)
  }

  /**
   * WAI-ARIA Tabs keyboard model. `role="tablist"` is a promise that the arrow
   * keys walk the tabs — without this the only way to change tabs is Tab (which
   * leaves the list) or the mouse. Selection follows focus, which is the
   * automatic-activation variant the APG recommends when panels render fast.
   */
  const handleNavKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (enabledIndexes.length === 0) return

    const position = enabledIndexes.indexOf(activeIndex)
    const step = (delta: number) => {
      const from = position === -1 ? (delta > 0 ? -1 : 0) : position
      const next = (from + delta + enabledIndexes.length) % enabledIndexes.length
      focusTabAt(enabledIndexes[next])
    }

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault()
        step(1)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault()
        step(-1)
        break
      case 'Home':
        event.preventDefault()
        focusTabAt(enabledIndexes[0])
        break
      case 'End':
        event.preventDefault()
        focusTabAt(enabledIndexes[enabledIndexes.length - 1])
        break
      default:
        break
    }
  }

  const activeItem = items.find((item) => item.key === currentKey)

  const isBottom = position === 'bottom'

  const nav = (
    <div className={styles['star-tab__nav-wrapper']}>
      <div
        ref={navRef}
        className={styles['star-tab__nav']}
        role="tablist"
        onKeyDown={handleNavKeyDown}
      >
        {items.map((item, index) => {
          const isActive = item.key === currentKey
          return (
            <button
              key={item.key}
              ref={(node) => {
                tabNodes.current[index] = node
              }}
              id={`${tabIdPrefix}-tab-${index}`}
              type="button"
              role="tab"
              data-tab-key={item.key}
              aria-selected={isActive}
              aria-controls={panelId}
              // One tab stop for the whole strip: Tab enters the list, arrows
              // move inside it. This is the roving tabindex the APG asks for.
              tabIndex={isActive ? 0 : -1}
              className={classNames(
                styles['star-tab__item'],
                isActive && styles['star-tab__item--active'],
                item.disabled && styles['star-tab__item--disabled'],
                isActive && item.activeClassName,
              )}
              style={isActive ? item.activeStyle : undefined}
              onClick={() => handleSelect(item.key, item.disabled)}
              disabled={item.disabled}
            >
              {item.icon ? (
                <span className={styles['star-tab__icon']}>{item.icon}</span>
              ) : null}
              <span className={styles['star-tab__label']}>{item.label}</span>
            </button>
          )
        })}
        <span
          className={classNames(
            styles['star-tab__indicator'],
            isBottom && styles['star-tab__indicator--bottom'],
          )}
          style={indicatorStyle}
        />
      </div>
    </div>
  )

  // 内容框：内联时它就是唯一的容器（边框在根节点上），外接时它自己带边框，
  // 选项卡条被挪到它外面。
  const panel = (
    <div
      id={panelId}
      className={styles['star-tab__panel']}
      role="tabpanel"
      aria-labelledby={activeTabId}
    >
      {!external && !isBottom ? nav : null}
      <div className={styles['star-tab__content']}>
        {activeItem ? activeItem.content : null}
      </div>
      {!external && isBottom ? nav : null}
    </div>
  )

  // 获取当前选中项的全局样式和类名
  const activeGlobalStyle = activeItem?.activeGlobalStyle
  const activeGlobalClassName = activeItem?.activeGlobalClassName

  return (
    <div
      {...rest}
      ref={ref}
      className={classNames(
        styles['star-tab'],
        isBottom && styles['star-tab--bottom'],
        external && styles['star-tab--external'],
        activeGlobalClassName,
        className,
      )}
      style={activeGlobalStyle}
    >
      {external && !isBottom ? nav : null}
      {panel}
      {external && isBottom ? nav : null}
    </div>
  )
})

export default StarTab
