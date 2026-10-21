# 接入指南

> [返回 README 目录](../README_ZH.md#目录)

`stardew-valley-ui` 面向 React 18+。公开入口只有三个：

| 子路径 | 内容 |
| --- | --- |
| `stardew-valley-ui` | 组件、Hooks、工具函数与类型（不含样式） |
| `stardew-valley-ui/style.css` | 聚合样式表 |
| `stardew-valley-ui/auto` | 与根入口等价的导出，**并在加载时自动注入样式** |

所有 Props 类型均可从根入口 `import type` 引入。**不要深导入内部路径**——
`dist/` 的目录结构不在兼容承诺内。

```bash
npm install stardew-valley-ui
# 或 bun add / pnpm add / yarn add stardew-valley-ui
```

React 与 ReactDOM 是 peer dependency，需由业务项目安装。

## 样式引入方式

两种方式**任选其一**：

```tsx
// 方式一（推荐）：显式引入样式
import 'stardew-valley-ui/style.css'
import { StarCard } from 'stardew-valley-ui'

// 方式二：自动注入，组件导入写法完全一致
import { StarCard } from 'stardew-valley-ui/auto'
```

取舍：

| | 显式 `style.css` | `auto` 入口 |
| --- | --- | --- |
| 代码量 | 多一行 import | 少一行 |
| SSR / SSG 首屏 | 无闪烁 | 样式在客户端注入，可能出现短暂无样式 |
| CSP | 无需 `unsafe-inline` | 需要 `style-src 'unsafe-inline'` |
| 样式落点 | 宿主构建产物 | 运行时 `<style>` |
| 适用 | Next.js / RSC / 企业 CSP 限制项目 | 纯客户端应用（Vite / CRA 等） |

> **两者可以共存但没必要**：注入前会检查页面上是否已存在样式表（通过 `:root { --stardew-valley-ui-styles: 1 }`
> 这个哨兵变量探测），因此即便项目里同时存在 `import 'stardew-valley-ui/style.css'` 与 `/auto` 入口，
> 也只会加载一份 CSS。重复导入 `/auto` 同样只注入一次。
>
> SSR 环境（没有 `document`）下 `/auto` 会静默跳过注入，不会抛错。

无论用哪种方式，组件内部类名都使用 CSS Modules，**不会**向宿主项目写入全局组件选择器，
可以与 Ant Design、Element Plus 等现有设计体系共存。

## 素材与部署

默认按钮、季节按钮、日历背景、加载动画及空状态图片都在库构建时随库产物嵌入或作为 Vite 资产发出。无论构建表示如何，使用方都不必复制或配置这些内置素材。

自定义图片 URL（例如 `backgroundSrc`、`imageSrc`、`src`）由业务项目负责。Vite 中优先传静态导入 URL，避免 base path、CDN 或 hash 更新导致的相对路径问题：

```tsx
import panelTexture from './assets/panel-texture.png'

<StarNineSliceButton backgroundSrc={panelTexture}>保存</StarNineSliceButton>
```

## 多语言

组件自带的文案（Dialog 的确认 / 取消、Pagination 的上一页 / 下一页、DatePicker 的整组按钮、Loading 与 EmptyState 的默认文字）来自库内字典，默认中文。要换成别的语言，从包入口引入 `I18nProvider`：

```tsx
import { I18nProvider } from 'stardew-valley-ui'

// 受控：语言由你自己的 store、路由或设置页决定
<I18nProvider lang={locale} onLangChange={setLocale}>
  <App />
</I18nProvider>
```

| prop | 作用 |
| --- | --- |
| `lang` | 受控语言（`'zh' \| 'en'`）。传入后 Provider 不再读写 `?lang=` 和 `localStorage`，完全听你的 |
| `defaultLang` | 非受控模式的初始语言 |
| `onLangChange` | 语言变更请求，两种模式都会触发；受控模式下由你决定是否采纳 |
| `messages` | 覆盖单条文案，如 `{ zh: { 'ui.dialog.confirm': '好的' } }`，未覆盖的键保持默认 |

**不挂 Provider 也不会报错**——组件退回中文。只有确实需要多语言的项目才需要这一步。

文案占位符使用双花括号 `{{token}}`，`interpolate(template, values)` 负责填充：

```tsx
import { interpolate, zhDict } from 'stardew-valley-ui'

interpolate(zhDict['ui.loading.progress'], { loaded: 3, total: 9 })
// → 正在加载 3 / 9 项资源
```

`zhDict` / `enDict` 也导出了，供你构建自己的语言菜单或 `t` 函数；请当作只读数据使用。

## 与表单库配合

`StarInput`、`StarTextarea`、`StarSelect`、`StarCheckbox`、`StarRadio`、`StarSwitch`、`StarRating` 的 `onChange` 传出的是**值**，不是 DOM 事件——这是有意的：`onChange={(value) => ...}` 不需要再写 `event.target.value`。

代价是与 `react-hook-form` 的 `register()` 默认契约不同，直接展开会拿到字符串而不是事件。用 `Controller` 接：

```tsx
import { Controller } from 'react-hook-form'

<Controller
  name="seed"
  control={control}
  render={({ field }) => (
    <StarInput
      ref={field.ref}
      value={field.value ?? ''}
      onChange={field.onChange}
      onBlur={field.onBlur}
      status={errors.seed ? 'error' : 'default'}
      message={errors.seed?.message}
      label="种子名称"
    />
  )}
/>
```

`StarInput` / `StarTextarea` / `StarSelect` 的 `ref` 指向可聚焦的原生节点（Select 指向根容器），`field.ref` 直接挂上即可。

## SSR 与客户端边界

纯展示组件可参与服务端渲染。以下能力会在挂载后访问浏览器 API：画布背景、`StarLoading`、`StarDivider`、`StarDialog`、`message`、`useClipboard`、`useLocalStorage`、`useNineSliceBackground`、`useMediaQuery`、`useResizeObserver`、`useClickOutside`。在 Next.js / RSC 中，请在含有这些组件或 Hooks 的最小交互边界添加：

```tsx
'use client'
```

`message(...)` 是命令式 API，应只从事件处理器、effect 或其他浏览器端逻辑调用，不能在组件 render 或服务端代码中调用。

## 维护者：构建与发布检查

```bash
bun run build:lib
bun run verify:package
```

第二条命令校验 ESM、CommonJS、类型、`./style.css` 与 `./auto` 五个出口是否都存在、样式是否已内嵌进 `/auto` 入口，并拒绝把演示站专用 `/stardewUi/` 资源路径带进 npm 包。

发布到 npm 的完整步骤（令牌配置、版本号、发布后核验、报错对照）见 [publishing.md](publishing.md)。