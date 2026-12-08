import './styles/global.module.scss'
import './styles/motion.scss'

export { ThemeProvider, useTheme, THEME_STORAGE_KEY } from './theme'
export type { ThemeMode, ResolvedTheme, ThemeContextValue } from './theme'
export { toNightSurface } from './utils/cardLighting'
export { BUTTON_VARIANT_COLORS, STAR_COLORS } from './styles/colorTokens'
export * from './components/ui'
export * from './hooks'
export * from './types'
// Bilingual support. `useComponentCopy` inside the library reads this context
// when it exists and falls back to Chinese when it does not, so a consumer that
// installs the package on its own is never forced to mount a provider — but one
// that *is* building a bilingual app has to be able to mount it. Without these
// exports the built-in copy (Dialog's 确认/取消, Pagination's pager labels,
// Loading's default text) could only ever be Chinese outside this repo.
//
// `dictionaries` / `zhDict` / `enDict` are exported so a consumer can read the
// key names it needs for `messages` overrides and build its own language menu.
// Treat them as read-only: the provider owns the objects.
export {
  I18nProvider,
  I18nContext,
  useI18n,
  useOptionalI18n,
  interpolate,
  dictionaries,
  zhDict,
  enDict,
} from './i18n'
export type { I18nContextValue, I18nProviderProps, I18nMessages, Lang, CopyKey } from './i18n'
export { classNames } from './utils/classNames'
export {
  isFunction,
  isString,
  isNumber,
  isBoolean,
  isObject,
  isArray,
  isNil,
  isBrowser,
  noop,
  identity,
  omit,
  pick,
  debounce,
  throttle,
  copyToClipboard,
} from './utils/helpers'
export {
  createPixelCircleClip,
  createPixelRoundedRectClip,
  createPixelPillClip,
  createPixelCornerClip,
  type PixelClipPath,
  type PixelCornerSize,
} from './utils/pixelShape'
export {
  calculateNineSliceLayout,
  drawNineSlice,
  type NineSliceInsets,
  type NineSliceDrawOptions,
  type NineSliceLayout,
} from './utils/nineSliceCanvas'
export {
  resolveAssetPath,
} from './utils/githubPages'
export {
  deriveCardLightingFromSurface,
  createCardPalette,
  getCardLighting,
  type CardLighting,
  type CardPalette,
  type CardSurfaceLighting,
} from './utils/cardLighting'
export {
  deriveProgressPalette,
  DEFAULT_PROGRESS_COLOR,
  DEFAULT_PROGRESS_BORDER,
  DEFAULT_PROGRESS_SHADOW,
  DEFAULT_PROGRESS_HIGHLIGHT,
  type ProgressPalette,
} from './utils/progressPalette'
export {
  deriveDividerPalette,
  DEFAULT_DIVIDER_COLOR,
  DEFAULT_DIVIDER_FRAME,
  DEFAULT_DIVIDER_HIGHLIGHT,
  DEFAULT_DIVIDER_SHADOW,
  type DividerPalette,
} from './utils/dividerPalette'
// The `StarGapBorder` component is gone, but its corner generator is kept: it is
// the reference implementation of the stepped "gap border" corner, and
// `pixelCorners` / the canvas painters still describe the house style in its terms.
export {
  createGapBorderCorners,
  type GapBorderCornerData,
  type CreateGapBorderCornersOptions,
} from './utils/gapBorderCorners'
// `CalendarItem['date']` is typed `CalendarInput`, so without these a consumer
// cannot construct a valid `items` array — they would have to deep-import
// `utils/calendar` from src, which the package does not expose.
//
// `CalendarCell` / `CalendarDayOfWeek` are the grid geometry that
// `buildCalendarCells` returns, so they have to travel with it. Note that
// `CalendarGrid` itself stays internal on purpose: it is Calendar and
// DatePicker's own skeleton, and its `cells` prop means a caller would have to
// re-derive the month grid by hand. `getCellButtonProps` already covers the
// customisation people actually ask for, and it is reachable through the two
// public components. Do not "fix" this by exporting CalendarGrid.
export {
  CHINA_STANDARD_TIME_OFFSET_MINUTES,
  normalizeToDayTimestamp,
  getMonthStartTimestamp,
  getTodayTimestamp,
  addMonths,
  isSameDay,
  sortRangeTimestamps,
  isDayInRange,
  groupCalendarItemsByDay,
  buildCalendarCells,
  type CalendarInput,
  type CalendarDayOfWeek,
  type CalendarCell,
} from './utils/calendar'
