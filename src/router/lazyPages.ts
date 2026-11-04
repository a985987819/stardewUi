import { lazy } from 'react'

/**
 * Route-level code splitting for the demo pages.
 *
 * These live outside `router/index.tsx` because that module exports the router
 * itself: mixing component and non-component exports in one file disables Vite's
 * Fast Refresh for it and forces a full page reload on every edit.
 *
 * Naming contract: `Star<Component>DemoPage` -> `../pages/<Component>Demo`.
 * `COMPONENT_ROUTES` in `./componentRegistry` references these exports, and
 * `./componentRegistry.sync.test.tsx` fails the suite when the two drift apart.
 * Append new entries at the end with `bun run gen:component <Name>`.
 */
export const StarGuideSelfUsePage = lazy(() => import('../pages/Guide'))
export const StarGuideAgentUsePage = lazy(() => import('../pages/GuideAgentUse'))
export const StarGuideDesignSystemPage = lazy(() => import('../pages/GuideDesignSystem'))
export const StarGuideLicensePage = lazy(() => import('../pages/GuideLicense'))
export const StarComponentsPage = lazy(() => import('../pages/Components'))
// A site page, not a component demo: kept here with the other non-component
// entries rather than registered in `componentRegistry`, which only tracks
// things with a `Star<Name>Demo` page.
export const StarSupportPage = lazy(() => import('../pages/Support'))
export const StarNineSliceButtonDemoPage = lazy(() => import('../pages/NineSliceButtonDemo'))
export const StarCalendarDemoPage = lazy(() => import('../pages/CalendarDemo'))
export const StarCardDemoPage = lazy(() => import('../pages/CardDemo'))
export const StarDatePickerDemoPage = lazy(() => import('../pages/DatePickerDemo'))
export const StarDialogDemoPage = lazy(() => import('../pages/DialogDemo'))
export const StarEmptyStateDemoPage = lazy(() => import('../pages/EmptyStateDemo'))
export const StarPopupDemoPage = lazy(() => import('../pages/PopupDemo'))
export const StarTypewriterDemoPage = lazy(() => import('../pages/TypewriterDemo'))
export const StarMessageDemoPage = lazy(() => import('../pages/MessageDemo'))
export const StarLoadingDemoPage = lazy(() => import('../pages/LoadingDemo'))
export const StarTabDemoPage = lazy(() => import('../pages/TabDemo'))
export const StarRatingDemoPage = lazy(() => import('../pages/RatingDemo'))
export const StarProgressDemoPage = lazy(() => import('../pages/ProgressDemo'))
export const StarSwitchDemoPage = lazy(() => import('../pages/SwitchDemo'))
export const StarCheckboxDemoPage = lazy(() => import('../pages/CheckboxDemo'))
export const StarInputDemoPage = lazy(() => import('../pages/InputDemo'))
export const StarDisplayFrameDemoPage = lazy(() => import('../pages/DisplayFrameDemo'))
export const StarAvatarDemoPage = lazy(() => import('../pages/AvatarDemo'))
export const StarDividerDemoPage = lazy(() => import('../pages/DividerDemo'))
export const StarDrawerDemoPage = lazy(() => import('../pages/DrawerDemo'))
export const StarBackToTopDemoPage = lazy(() => import('../pages/BackToTopDemo'))
export const StarTitleDemoPage = lazy(() => import('../pages/TitleDemo'))
export const StarPixelTextDemoPage = lazy(() => import('../pages/PixelTextDemo'))
export const StarTagDemoPage = lazy(() => import('../pages/TagDemo'))
export const StarRadioDemoPage = lazy(() => import('../pages/RadioDemo'))
export const StarSelectDemoPage = lazy(() => import('../pages/SelectDemo'))
export const StarBadgeDemoPage = lazy(() => import('../pages/BadgeDemo'))
export const StarTextareaDemoPage = lazy(() => import('../pages/TextareaDemo'))
export const StarAlertDemoPage = lazy(() => import('../pages/AlertDemo'))
export const StarSkeletonDemoPage = lazy(() => import('../pages/SkeletonDemo'))
export const StarPaginationDemoPage = lazy(() => import('../pages/PaginationDemo'))
export const StarCollapseDemoPage = lazy(() => import('../pages/CollapseDemo'))
export const StarSliderDemoPage = lazy(() => import('../pages/SliderDemo'))
export const StarInputNumberDemoPage = lazy(() => import('../pages/InputNumberDemo'))
export const StarSegmentedDemoPage = lazy(() => import('../pages/SegmentedDemo'))
export const StarStepsDemoPage = lazy(() => import('../pages/StepsDemo'))
export const StarBreadcrumbDemoPage = lazy(() => import('../pages/BreadcrumbDemo'))
export const StarTimelineDemoPage = lazy(() => import('../pages/TimelineDemo'))
export const StarPopconfirmDemoPage = lazy(() => import('../pages/PopconfirmDemo'))
export const StarStatisticDemoPage = lazy(() => import('../pages/StatisticDemo'))
