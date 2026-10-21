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
  `interpolate`、`zhDict` / `enDict` 与 `Lang` 类型现在从包入口导出。此前它们在
  `src/i18n/` 里完整实现，但没有转出到 `src/index.ts`，导致装了这个库的英文项目
  无法切换语言——Dialog 的「确认 / 取消」、Pagination 的翻页 aria、Loading 与
  EmptyState 的默认文案只能是中文。
- `I18nProvider` 接受 `lang`（受控，从此不读写 `?lang=` 与 `localStorage`）、
  `defaultLang`、`onLangChange`、`messages`（按语言覆盖单条文案）。此前它只收
  `children`，语言只能从本站的路由约定推断，消费方即便拿到 Provider 也切不了。
- **`StarDialog.confirm(options)`**：命令式确认，返回 `Promise<boolean>`。
  「点删除 → 确认」不必再为每个列表写一个 `useState` 和两个回调。
- **`StarDialogProps.portalContainer`**：遮罩挂载点可指定，用于 Shadow DOM、
  iframe 或样式隔离容器；`confirm()` 用它把整棵树关在自己创建的节点里。
- **`StarCollapseProps.expandIcon`**：自定义展开图标，支持节点或 `({ open }) => node`。
- **`StarCardProps.headingLevel`**：标题语义层级，默认 `3`。
- **`message.destroy()`**：清空当前所有提示，供路由切换时使用。
- 四个通用 hooks：`useControllableState`、`useClickOutside`、`useMediaQuery`、
  `useResizeObserver`；`useFocusTrap` 也一并对外开放。
- `Card` / `Tag` / `Collapse` / `Skeleton` / `Pagination` / `Tab` 支持 `ref` 转发。
- `docs/theming.md`：改色该走 prop 还是 CSS 变量、逐组件变量清单。
- `CHANGELOG.md`（本文件）。

### 变更

- **`StarSelect` 补齐 ARIA listbox 键盘模型**：焦点进入面板，↑↓ / Home / End /
  Enter / Esc / Tab 可用，首字母跳转，`aria-activedescendant` 指向高亮项。
- **`StarTab` 补齐 tabs 键盘模型**：roving tabindex（整条 strip 一个 tab stop）、
  ←→ / Home / End 移动并选中、跳过 `disabled`。
- **`StarDialog.content` 放宽为 `ReactNode | ReactNode[]`**，并补 `aria-describedby`。
  节点内容不再走打字机——没有字符可「打」，否则「下一页」会卡在永不结束的动画上。
- **`Pagination` 的每页条数改用 `StarSelect`**，展开态不再由系统绘制。
- `Card`、`DatePicker` 的若干内联/工具类样式回到样式表，详见下方修复。

### 修复

- **进度文案的占位符从未被替换**。`ui.loading.progress` 写的是单花括号
  `{loaded} / {total}`，而 `interpolate()` 只识别 `{{token}}`，
  于是屏幕阅读器会把 `{loaded}` 原样念出来。中英文两处均已改为双花括号。
- **Card 的 body 光照层在发布产物里失效**。该层的位置由 Tailwind 工具类
  `pointer-events-none absolute inset-0` 决定，而 Tailwind 只为本仓库的演示站配置，
  这两个类从未进入 `dist/stardew-valley-ui.css`。结果是在演示站能看到内阴影、
  装到项目里却退化成零尺寸的 inline `<span>`。现已改为 `Card.module.scss` 里的
  `__body-overlay` 类。
- **DatePicker 内联触发器完全没有样式**。`date-picker-inline-wrap` 等三个类名取自
  `DatePicker.module.scss`，实际定义在 `WheelPicker.module.scss`，`styles[...]` 返回
  `undefined`。
- Card 头部原本在 JSX 里内联 `justifyContent: 'flex-start'`，与 `__header` 的
  样式声明重复且打断 `!important` 之外的覆盖方式。对齐回到样式表。
- 删除 4 处指向不存在规则的类名引用（Checkbox ×2、Radio、Dialog）。
- 两处测试里的 `require()` 改为 `createRequire`，`bun run lint` 恢复全绿。

### 内部

- 三条跨文件守卫：`classReference`（类名必须在样式表里存在，且禁止裸 Tailwind 类）、
  `index.exports`（`src/i18n` / `src/hooks` 导出的符号必须能从包入口到达）、
  `dictionaries` 的占位符格式断言。
- `docs/audit-2026-10.html`：覆盖度与 API 审计报告，含本轮修复状态。

## [0.3.0]

### 破坏性变更

四条统一性改造，逐条对照与升级步骤见 [`docs/migration-0.3.md`](docs/migration-0.3.md)：

- 可见性 prop 统一为 `open` / `defaultOpen`（`StarAlert`、`StarTag`、`StarBackToTop`
  不再接受 `visible`）。
- `color` 统一为 CSS 颜色，预设色走 `surface` / `tone` 等专用 prop
  （`CardThemeColor` 已废弃）。
- `size` 统一为三档预设，同时保留 `number` 作为精确尺寸的逃生口。
- `onChange` 的传出类型保持各组件原有约定（值而非 DOM 事件），未做改动。
