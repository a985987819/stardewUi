# 主题与样式定制

> [返回 README 目录](../README_ZH.md#目录)

这份文档回答一件事：**想改颜色、尺寸、间距时，该动哪一层。**

先说结论，按可靠性排序：

| 优先级 | 手段 | 适用于 | 可靠性 |
| --- | --- | --- | --- |
| 1 | 组件 prop（`color` / `surface` / `tone` / `variant` / `size`） | 绝大多数「换个颜色」的需求 | 稳定承诺 |
| 2 | 内联 `style` 传 CSS 变量 | prop 没覆盖到的细节（高度、间距、字号） | 稳定承诺 |
| 3 | 外部 CSS 选择器覆盖 | 全局统一改一处 | **不推荐**，见 §4 |

---

## 1. Card 从一个基色推导整套光照

`color` 和配色预设传入的是**基色**。`src/utils/cardLighting.ts` 先用同一组 HSL 位移从基色生成可见底色，再派生边框各层、兼容光照变量、木纹与文字颜色：

```ts
import { createCardPalette } from 'stardew-valley-ui'

const palette = createCardPalette('#274d70')
// border:            基色本身
// background:        基色 HSL(+0.18°, 饱和度 ×1.039, 亮度 +0.23)
// borderHighlight:   HSL(-6°, 饱和度 ×0.75, 亮度 -0.15)
// borderInnerShadow: HSL(-6°, 饱和度 ×0.90, 亮度 -0.08)
// outerShadow:       HSL(-6°, 饱和度 ×0.72, 亮度 -0.16)，再叠加透明度
// innerGlow:         HSL(+4°, 饱和度 ×0.34, 亮度 +0.42)，再叠加透明度
// text:              向暗色求解至 10:1；暗面则向浅色求解至 4.8:1
```

`borderOuterGlow` 会跟随派生底色的相对亮度选择方向：亮面（亮度 > 0.30）沿原配方提亮，暗面则向更暗的同色阶移动，避免暗色卡片的外沿反而发出白光。`deriveCardLightingFromSurface` 仍保留给已经持有可见底色值的调用方；`StarCard` 的 `bodyColor` 是同一语义的组件级入口，常规换肤仍应传 `color`。

Card 本体是图 2 那样的**阶梯缺角像素面板**：四角各用两级 3px 台阶裁出 6px 的方块缺角；外沿 3px 深色线，内部依次铺 3px 宽的 `borderInnerShadow`、`innerBorder`、`border`、`borderHighlight`、`borderOuterGlow` 硬边色带；标题区与正文之间是 12px 的四色硬边分隔带。它不使用连续圆角，也不绘制柔和外投影。`borderLight`、`outerShadow`、`innerGlow`、`body*` 光照变量与木纹仍会计算并注入，便于已有自定义样式和 Canvas 消费方平滑过渡，但当前面板不会把它们当作模糊光晕绘制。

想直接试颜色、检查每一层的 hex/rgba、切换明暗背景并复制 CSS 变量，可打开独立的 [Card 配色实验台](../public/card-color-lab.html)。组件内部全部走同一套配方，所以不要手调单个派生颜色常量。

## 2. 先试 prop

大部分视觉需求不需要碰 CSS。

| 组件 | 改颜色 | 改尺寸 | 改形态 |
| --- | --- | --- | --- |
| `StarCard` | `color`（自定义 hex 基色）/ `surface`（10 个基色预设）/ `bodyColor`（已有可见底色令牌） | `size` | `variant` |
| `StarNineSliceButton` | `variant`（含 `concise` / `seasonal` 等） | `size` | `block` / `icon` |
| `StarTag` | `tone`（6 个预设）/ `color` | — | `closable` |
| `StarAlert` | `type` | — | `showIcon` / `closable` |
| `StarProgress` | `color` | `segmentSize` | `variant` |
| `StarRating` | `color` / `emptyColor` | — | `icon` / `allowHalf` |
| `StarAvatar` | `color` | `size` | `shape` |
| `StarInput` / `StarTextarea` | `status` / `color` | `size` | `block` |
| `StarSelect` | — | `size` | `block` |
| `StarPopup` | `color` | — | `role` / `arrow` |
| `StarTitle` | `color` | `fontSize` | `level` / `showShadow` |

> **`StarCard` 的所有 `--card-*` 变量都由 `color` / `surface` 在 JS 里推导后内联注入。**
> 从外部覆盖它们不会有任何效果——改底色请用 prop，这是唯一入口。

## 3. 变量清单（内联 style 用）

CSS Modules 把类名哈希掉了，所以这些变量**通过内联 `style` 传**最可靠：

```tsx
<StarInput
  label="种子名称"
  style={{ '--star-input-height': '44px', '--star-input-padding': '10px 14px' } as React.CSSProperties}
/>

<StarSelect
  options={options}
  style={{ '--select-height': '26px', '--select-font-size': '12px' } as React.CSSProperties}
/>
```

### 表单控件

| 组件 | 变量 | 作用 |
| --- | --- | --- |
| Input | `--star-input-surface` / `--star-input-ring` / `--star-input-text` | 凹陷面板的底色、外框、文字 |
| Input | `--star-input-bevel-dark` / `--star-input-bevel-light` | 斜面的暗边与亮边 |
| Input | `--star-input-height` / `--star-input-padding` / `--star-input-font-size` | 尺寸 |
| Input | `--star-input-accent` | 焦点光晕与清除按钮（**优先用 `color` prop**） |
| Textarea | `--star-textarea-surface` / `-ring` / `-text` / `-bevel-dark` / `-bevel-light` | 同上 |
| Textarea | `--star-textarea-padding` / `--star-textarea-font-size` | 尺寸 |
| Select | `--select-ring` / `--select-surface` / `--select-text` / `--select-accent` | 面板与强调色 |
| Select | `--select-height` / `--select-padding` / `--select-font-size` | 尺寸（`Pagination` 用它把下拉压到 26px） |
| Select | `--select-chevron-face` / `-ink` / `-box` / `-pad` | 右侧箭头键 |

### 选择与开关

| 组件 | 变量 | 作用 |
| --- | --- | --- |
| Checkbox | `--checkbox-frame-width` / `--checkbox-inner-width` | 外框层与内层厚度 |
| Checkbox | `--checkbox-control-size` / `--checkbox-check-size` | 控件与勾的大小 |
| Checkbox | `--checkbox-label-size` / `--checkbox-loss-duration` | 字号、取消勾选的动画时长 |
| Radio | `--radio-frame-width` / `--radio-inner-width` / `--radio-control-size` | 同上 |
| Radio | `--radio-check-size` / `--radio-label-size` / `--radio-loss-duration` | 同上 |
| Switch | `--switch-on-color` / `--switch-on-edge` | 打开态的面与沿 |
| Switch | `--switch-track-width` / `-height` / `--switch-thumb-size` / `--switch-thumb-lift` | 轨道与滑块 |
| Switch | `--switch-frame-width` / `--switch-slot-inset` | 外框与凹槽 |

### 展示与反馈

| 组件 | 变量 | 作用 |
| --- | --- | --- |
| Alert | `--star-alert-fill` / `--star-alert-border` / `--star-alert-ink` | 三件套；`type` 只选预设，自定色用这三个 |
| Progress | `--star-progress-fill` / `-border` / `-shadow` / `-highlight` / `-empty` | 进度条的五层 |
| Progress | `--star-progress-cell-width` / `-gap` / `-frame-width` / `-notch` | 像素格几何 |
| Tag | `--tag-ring` / `--tag-text` / `--tag-accent` | 由 `tone` / `color` 注入 |
| Rating | `--star-rating-color` / `--star-rating-empty-color` | 由 `color` / `emptyColor` 注入 |
| Loading | `--star-loading-size` / `--star-loading-gap` | 直径与间距（也可用 `size` / `gap` prop） |
| NineSliceButton | `--nine-slice-button-icon-size` | 图标尺寸 |

> **表中标「由 … 注入」的变量只是把 prop 的结果落到 CSS**。直接覆盖它们能生效，但
> 一旦组件重渲染就会被 prop 值冲掉——用 prop。

## 4. 为什么不推荐全局 CSS 覆盖

组件把变量定义在**自己的根元素**上（`.star-select { --select-ring: … }`），不是从 `:root` 继承。
这意味着：

```css
/* 不生效：根元素上的定义比继承值优先级更高 */
:root {
  --select-ring: #6b4423;
}
```

要生效只能提高选择器强度，而类名被 CSS Modules 哈希过，唯一能选到的方式是匹配前缀：

```css
/* 能生效，但依赖内部类名格式——升级后可能失效，不承诺兼容 */
[class*='_star-select_'] {
  --select-ring: #6b4423;
}
```

结论：**能用 prop 就用 prop，能内联就用内联**。跨组件的统一换肤目前没有可靠做法。

## 5. 当前边界

- **没有 `ConfigProvider`**。语言由 `I18nProvider` 提供（见[接入指南](consumer-integration.md#多语言)），
  日/夜模式由 `ThemeProvider` 统一驱动；主题色、动效开关、尺寸档位仍逐组件传。
- Card 在夜间把白天派生出的底色移到同色相深胡桃，再重新计算暗面光照，不会对任意暗色输入强行反相。
- **没有 token 层**。`--star-raw-*` 是内部基础色，随版本变动，不要依赖。

后两项仍列在[审计报告的待办](audit-2026-10.html#status)里。
