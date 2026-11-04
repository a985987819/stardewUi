import { useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarBreadcrumb, StarNineSliceButton, type StarBreadcrumbProps } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

type Crumb = StarBreadcrumbProps['items'][number]

const copy = {
  zh: {
    title: '面包屑 Breadcrumb',
    desc: '一块钉在页面顶端的羊皮纸小路牌：走过的层级沿着木色分隔符串成一串，脚下的当前位置被加粗钉死在路牌末端——它带着 aria-current="page"，是纯文字而不再是链接。层级太长时，中间的路标自动收进一枚可点开的省略号。',
    toc: ['基础层级', '链接与回调', '折叠长路径', 'API'],
    demos: [
      [
        '基础层级',
        '从农场到皮埃尔杂货店的固定层级：农场 → 鹈鹕镇 → 皮埃尔杂货店。有 href 的层级渲染成真正的 <a>；最后一项自动带上 aria-current="page" 并退化为加粗墨字——你现在就站在店里，不必再点回自己。悬停任何一个可走的层级，墨字都会染上农场绿。',
      ],
      [
        '链接与回调',
        'onClick 把层级变成 <button type="button">：点「鹈鹕镇巴士站」不会跳页，站点名记进下面的面板，适合接自己的路由；中间没有 href 也没有 onClick 的项只是文字；disabled 会把带链接的层级整个停掉——锚点摘掉 href（并挂上 aria-disabled）、按钮挂上原生 disabled，点下去都无声。「矿洞」那条路还没修好，正好示范停用态。',
      ],
      [
        '折叠长路径',
        '矿洞百层探险的完整路条一共九站。maxItems={5} 时开头三站与「第 100 层」留在路牌上，中间的层号收进一枚「…」；点开省略号即展开完整路径，展开时有一步轻淡入，且不会再自动折回去——问过路的读者不该被重新折起来。点「重新折叠路牌」复位演示。ellipsisText 可以把「…」换成你自己的记号。',
      ],
    ],
    basicLabel: '农场小路',
    farm: '农场',
    town: '鹈鹕镇',
    shop: '皮埃尔杂货店',
    clickLabel: '镇上出行',
    lastStopLabel: '最近一次点击',
    nothingYet: '还没有点过任何一站',
    foldLabel: '矿洞百层路条',
    resetFold: '重新折叠路牌',
  },
  en: {
    title: 'Breadcrumb',
    desc: 'A small parchment signpost nailed at the top of a page: the levels you walked through strung along wooden knots, with the place you stand pinned to the end in bold ink — it carries aria-current="page" and is plain text, no longer a link. When the path outgrows the signpost, the middle crumbs fold behind one clickable ellipsis.',
    toc: ['Basic Levels', 'Links & Callbacks', 'Folding a Long Path', 'API'],
    demos: [
      [
        'Basic Levels',
        'The fixed trail from the farm to Pierre\'s shop: Farm → Pelican Town → Pierre\'s Shop. Crumbs with href render as real <a> elements; the last one takes aria-current="page" and settles into bold ink — you are standing in the shop, there is no need to click back into yourself. Hover any walkable crumb and the ink tints farm green.',
      ],
      [
        'Links & Callbacks',
        'onClick turns a crumb into a <button type="button">: clicking the Pelican Town bus stop stays on the page and logs the stop into the panel below, ready for your own router. A middle crumb with neither href nor onClick is plain text; disabled parks a linked crumb entirely — anchors drop their href (and take aria-disabled), buttons go natively inert, and neither answers a click. The mine road is closed, which demos the parked state.',
      ],
      [
        'Folding a Long Path',
        'The full hundred-floor mine run is nine stops long. With maxItems={5} the first three stops and Floor 100 stay on the signpost while the middle floors fold behind one ellipsis; clicking it unfolds the whole path with a light fade, and the trail never re-folds itself — a reader who asked for the whole path should keep it. Click Re-fold the signpost to reset the demo. ellipsisText swaps the ellipsis for your own mark.',
      ],
    ],
    basicLabel: 'Farm trail',
    farm: 'Farm',
    town: 'Pelican Town',
    shop: "Pierre's Shop",
    clickLabel: 'Around town',
    lastStopLabel: 'Last stop clicked',
    nothingYet: 'No stop clicked yet',
    foldLabel: 'Hundred-floor mine run',
    resetFold: 'Re-fold the signpost',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  basicLabel: string
  farm: string
  town: string
  shop: string
  clickLabel: string
  lastStopLabel: string
  nothingYet: string
  foldLabel: string
  resetFold: string
}>

/** The bus-stop crumb reports its click; the mine road is closed for works. */
const buildClickTrail = (
  lang: Lang,
  onStop: (name: string) => void,
): StarBreadcrumbProps['items'] => [
  { title: lang === 'zh' ? '农场' : 'Farm', href: '#breadcrumb-links' },
  { title: lang === 'zh' ? '矿洞' : 'The Mines', href: '#breadcrumb-links', disabled: true },
  {
    title: lang === 'zh' ? '鹈鹕镇巴士站' : 'Pelican Town bus stop',
    onClick: () => onStop(lang === 'zh' ? '鹈鹕镇巴士站' : 'Pelican Town bus stop'),
  },
  { title: lang === 'zh' ? '皮埃尔杂货店' : "Pierre's Shop" },
]

const MINE_FLOORS = [25, 50, 75, 90, 95, 100]

/** Nine stops down the shaft; the last floor stays the current page. */
const buildFoldTrail = (lang: Lang): StarBreadcrumbProps['items'] => [
  { title: lang === 'zh' ? '农场' : 'Farm', href: '#breadcrumb-fold' },
  { title: lang === 'zh' ? '山区' : 'Mountain', href: '#breadcrumb-fold' },
  { title: lang === 'zh' ? '矿洞电梯' : 'Mine elevator', href: '#breadcrumb-fold' },
  ...MINE_FLOORS.map(
    (floor): Crumb => ({
      title: lang === 'zh' ? `第 ${floor} 层` : `Floor ${floor}`,
      href: '#breadcrumb-fold',
    }),
  ),
]

const apiData = {
  zh: [
    { property: 'items', description: '路径条目：title 必填；href 渲染成 <a>，onClick 渲染成按钮，两者皆无的中间项是纯文字；最后一项永远是加粗的当前页文字', type: 'StarBreadcrumbItem[]', default: '-' },
    { property: 'separator', description: '自定义分隔符节点，默认是木色的像素 ›（12px ChevronRight）', type: 'ReactNode', default: '›' },
    { property: 'maxItems', description: '路径最多同时显示几条；超出的中间项收进省略号，点击展开全部且不再折回。小于 3 不折叠——开头、省略号与结尾至少占三位', type: 'number', default: '-' },
    { property: 'ellipsisText', description: '折叠省略号按钮上的文字', type: 'string', default: "'…'" },
    { property: 'aria-label', description: '整块路牌的无障碍名称，随 nav 元素播报', type: 'string', default: '-' },
  ],
  en: [
    { property: 'items', description: 'The trail: title required; href renders an <a>, onClick renders a button, middle crumbs with neither render as plain text. The last crumb is always the bold current-page text.', type: 'StarBreadcrumbItem[]', default: '-' },
    { property: 'separator', description: 'Custom node between crumbs; defaults to a wooden pixel › (a 12px ChevronRight).', type: 'ReactNode', default: '›' },
    { property: 'maxItems', description: 'Maximum crumbs shown at once; middle crumbs fold behind the ellipsis, which expands the full trail for good. No folding below 3 — head, ellipsis, and tail already fill three slots.', type: 'number', default: '-' },
    { property: 'ellipsisText', description: 'Text printed on the fold button.', type: 'string', default: "'…'" },
    { property: 'aria-label', description: 'Accessible name of the whole signpost, announced with the navigation role.', type: 'string', default: '-' },
  ],
}

const basicCode = `import { StarBreadcrumb } from 'stardew-valley-ui'

export function FarmTrail() {
  const crumbs = [
    { title: 'Farm', href: '#farm' },
    { title: 'Pelican Town', href: '#town' },
    { title: "Pierre's Shop" },
  ]

  // The last crumb stays plain bold text: it is where you already are.
  return <StarBreadcrumb items={crumbs} aria-label="Farm trail" />
}`

const clickCode = `import { useState } from 'react'
import { StarBreadcrumb } from 'stardew-valley-ui'

export function AroundTown() {
  // A click reports the stop; href crumbs stay real links.
  const [stop, setStop] = useState('—')
  const crumbs = [
    { title: 'Farm', href: '#farm' },
    { title: 'The Mines', href: '#mines', disabled: true },
    { title: 'Bus stop', onClick: () => setStop('Bus stop') },
  ]

  return (
    <>
      <StarBreadcrumb items={crumbs} aria-label="Around town" />
      <p>Last stop clicked: {stop}</p>
    </>
  )
}`

const foldCode = `import { StarBreadcrumb } from 'stardew-valley-ui'

export function MineShaft() {
  const floors = [
    { title: 'Farm', href: '#farm' },
    { title: 'Mountain', href: '#mountain' },
    { title: 'Mine elevator', href: '#elevator' },
    { title: 'Floor 25', href: '#f25' },
    { title: 'Floor 50', href: '#f50' },
    { title: 'Floor 100', href: '#f100' },
  ]

  // First and last stay visible; the middle folds behind "…".
  return (
    <StarBreadcrumb items={floors} maxItems={5} aria-label="Mine shaft" />
  )
}`

function StarBreadcrumbDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The bus-stop crumb is interactive so the callback can be watched; the
  // folded trail remounts when the reader resets the demo.
  const [lastStop, setLastStop] = useState<string | null>(null)
  const [foldKey, setFoldKey] = useState(0)
  const toc = t.toc.map((title, index) => ({ id: ['basic', 'links', 'fold', 'api'][index], title, level: 1 }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo
        id="basic"
        title={t.demos[0][0]}
        description={t.demos[0][1]}
        code={basicCode}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, width: '100%' }}>
          <StarBreadcrumb
            items={[
              { title: t.farm, href: '#breadcrumb-basic' },
              { title: t.town, href: '#breadcrumb-basic' },
              { title: t.shop },
            ]}
            aria-label={t.basicLabel}
          />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="links"
        title={t.demos[1][0]}
        description={t.demos[1][1]}
        code={clickCode}
        data={[{ label: t.lastStopLabel, value: lastStop ?? t.nothingYet }]}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, width: '100%' }}>
          <StarBreadcrumb
            items={buildClickTrail(lang, setLastStop)}
            aria-label={t.clickLabel}
          />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="fold"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={foldCode}
      >
        <div style={{ display: 'grid', gap: 12, width: '100%' }}>
          <StarBreadcrumb
            key={foldKey}
            items={buildFoldTrail(lang)}
            maxItems={5}
            aria-label={t.foldLabel}
          />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <StarNineSliceButton type="button" size="small" onClick={() => setFoldKey(foldKey + 1)}>
              {t.resetFold}
            </StarNineSliceButton>
          </div>
        </div>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarBreadcrumbDemoPage
