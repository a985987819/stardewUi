# 更新日志

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

> **关于 0.4.0 与 0.5.0**：这两个版本的逐条改动没有留存记录。
> 破坏性变更的完整说明一直在 [`docs/migration-0.3.md`](docs/migration-0.3.md)，
> 0.3.0 之前的版本未整理。本文件从 0.5.0 之后开始按版本累积，
> 新增改动请加在 `[Unreleased]` 下，发版时改成版本号并补日期。

## [Unreleased]

### 新增

- **多语言能力对消费方开放**：`I18nProvider`、`useI18n`、`useOptionalI18n`、
  `interpolate` 与 `Lang` 类型现在从包入口导出。此前它们在 `src/i18n/` 里完整实现，
  但没有转出到 `src/index.ts`，导致装了这个库的英文项目无法切换语言——
  Dialog 的「确认 / 取消」、Pagination 的翻页 aria、Loading 与 EmptyState 的默认文案
  只能是中文。现在挂一个 Provider 即可全站生效。
- `CHANGELOG.md`（本文件）。

### 修复

- **进度文案的占位符从未被替换**。`ui.loading.progress` 写的是单花括号
  `{loaded} / {total}`，而 `interpolate()` 只识别 `{{token}}`，
  于是屏幕阅读器会把 `{loaded}` 原样念出来。中英文两处均已改为双花括号。
  单测此前只验证了插值函数本身，没有检查字典里既有键的格式。
- **Card 的 body 光照层在发布产物里失效**。该层的位置由 Tailwind 工具类
  `pointer-events-none absolute inset-0` 决定，而 Tailwind 只为本仓库的演示站配置，
  这两个类从未进入 `dist/stardew-valley-ui.css`。结果是在演示站能看到内阴影、
  装到项目里却退化成零尺寸的 inline `<span>`。现已改为 `Card.module.scss` 里的
  `__body-overlay` 类。
- Card 头部原本在 JSX 里内联 `justifyContent: 'flex-start'`，与 `__header` 的
  样式声明重复且打断 `!important` 之外的覆盖方式。对齐回到样式表，并补
  `Card.styles.test.ts` 锁住这两条。

## [0.3.0]

### 破坏性变更

四条统一性改造，逐条对照与升级步骤见 [`docs/migration-0.3.md`](docs/migration-0.3.md)：

- 可见性 prop 统一为 `open` / `defaultOpen`（`StarAlert`、`StarTag`、`StarBackToTop`
  不再接受 `visible`）。
- `color` 统一为 CSS 颜色，预设色走 `surface` / `tone` 等专用 prop
  （`CardThemeColor` 已废弃）。
- `size` 统一为三档预设，同时保留 `number` 作为精确尺寸的逃生口。
- `onChange` 的传出类型保持各组件原有约定（值而非 DOM 事件），未做改动。
