import { useState } from 'react'
import { Footprints, Leaf, Pickaxe, Skull, Sword } from 'lucide-react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarNineSliceButton, StarTimeline, type StarTimelineProps } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

const copy = {
  zh: {
    title: '时间线 Timeline',
    desc: '沿栅栏木桩铺开的时间线：每个事件钉在自己的木桩上，桩头是阶梯角的像素圆点，桩与桩之间用木色实线连成一条篱笆线；末尾可以再挂一根虚线的待定桩。纯展示、无交互——tone 与 icon 只负责给桩头刷漆刻徽。',
    toc: ['四季农事记', '冒险公会日志', '修谷仓工期', 'API'],
    demos: [
      [
        '四季农事记',
        '一年农事沿一根篱笆线排开：title 是季节，meta 记日期，content 写当季的活计。所有桩头默认刷农场绿（primary），木色实线一段接一段，一直铺到最后一个事件为止。',
      ],
      [
        '冒险公会日志',
        'tone 给桩头刷不同的漆：primary 探索绿、success 收获金、warning 蜂蜜、danger 赤陶、muted 木灰——最后那根是没上漆的原木桩；icon 把自己的徽记刻进桩头，覆写空白的圆点面。公会的一天：采药 → 讨伐 → 深层钻探 → 幽灵遇袭 → 雾林深处。每个节点的序号与 tone 都会随 aria 播报。',
      ],
      [
        '修谷仓工期',
        'pending 在末尾挂一根虚线待定桩：已排定的日子用实线连到下一站，最后一根实桩与待定桩之间换成虚线——工期还没排出来。mode="alternate" 让条目左右交错在篱笆两侧；点按钮在 left 与 alternate 之间切换，面板同步当前布局。尾段虚线只在传了 pending 时出现。',
      ],
    ],
    yearLabel: '农场四季',
    guildLabel: '冒险公会日志',
    barnLabel: '修谷仓工期',
    barnPending: '罗宾还在排后面的工期……',
    modeValue: '当前布局',
    flipLayout: '切换交错布局',
  },
  en: {
    title: 'Timeline',
    desc: 'A timeline strung along fence posts: one event pinned per post, stepped pixel dots for heads, and a wooden rail running post to post; a dashed, undated post can hang at the end. Pure display, no interaction — tone and icon only ever repaint the heads.',
    toc: ['Farm Year', 'Adventurer\'s Guild Log', 'Barn Repair Schedule', 'API'],
    demos: [
      [
        'Farm Year',
        'A farming year laid along one fence rail: title is the season, meta holds the date, content tells the chore. Every head defaults to the farm green (primary), and the solid wooden stretches run all the way to the last event.',
      ],
      [
        'Adventurer\'s Guild Log',
        'tone repaints the heads: primary farm green, success harvest gold, warning honey, danger terracotta, muted bare wood — the last post is the one unpainted stake; icon carves your own mark into the head, overwriting the blank dot face. A guild day: herbs → slime patrol → deep shaft → ghost ambush → the foggy woods. Each node announces its ordinal and tone to a screen reader.',
      ],
      [
        'Barn Repair Schedule',
        'pending hangs one dashed, undated post at the end: scheduled days connect with solid rail, and the stretch between the last real post and the pending one turns dashed — the rest of the schedule is not laid out yet. mode="alternate" staggers the entries either side of the rail; the button flips between left and alternate, and the panel follows. The dashed stretch only appears when pending is passed.',
      ],
    ],
    yearLabel: 'Farm year',
    guildLabel: "Adventurer's Guild log",
    barnLabel: 'Barn repair schedule',
    barnPending: 'Robin is still scheduling the rest…',
    modeValue: 'Current layout',
    flipLayout: 'Flip the stagger',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  yearLabel: string
  guildLabel: string
  barnLabel: string
  barnPending: string
  modeValue: string
  flipLayout: string
}>

const YEAR_ITEMS: Record<Lang, StarTimelineProps['items']> = {
  zh: [
    { title: '春 · 播种', meta: '春 1 日', content: '翻土施肥，种下防风草和土豆。' },
    { title: '夏 · 灌溉', meta: '夏 1 日', content: '蓝莓每天清晨浇透，午后补一轮。' },
    { title: '秋 · 收获', meta: '秋 16 日', content: '南瓜赶在集市前收进谷仓。' },
    { title: '冬 · 休整', meta: '冬 1 日', content: '修鸡舍、清鱼塘，规划来年的布局。' },
  ],
  en: [
    { title: 'Spring · Sowing', meta: 'Spring 1', content: 'Till and fertilize, plant parsnips and potatoes.' },
    { title: 'Summer · Watering', meta: 'Summer 1', content: 'Soak the blueberries each morning, top up at noon.' },
    { title: 'Fall · Harvest', meta: 'Fall 16', content: 'Get the pumpkins into the barn before the fair.' },
    { title: 'Winter · Tending', meta: 'Winter 1', content: 'Fix the coop, clear the pond, plan next year.' },
  ],
}

const icon = (Glyph: typeof Leaf) => <Glyph size={12} strokeWidth={2.5} aria-hidden />

const GUILD_ITEMS: Record<Lang, StarTimelineProps['items']> = {
  zh: [
    { title: '晨露采药', meta: '山间 · 清晨', tone: 'success', icon: icon(Leaf), content: '采到 4 株黄水仙，两株品相很好。' },
    { title: '史莱姆讨伐', meta: '矿井 15 层', tone: 'primary', icon: icon(Sword), content: '清空史莱姆巢穴，掉落 12 团史莱姆泥。' },
    { title: '深层钻探', meta: '矿井 55 层', tone: 'warning', icon: icon(Pickaxe), content: '梯子断了两根，矿车轨道有点松。' },
    { title: '幽灵遇袭', meta: '矿井 81 层', tone: 'danger', icon: icon(Skull), content: '战力不足，撤退到 75 层的电梯。' },
    { title: '雾林深处', meta: '路线未探明', tone: 'muted', icon: icon(Footprints), content: '没有地图，等雨停之后再说。' },
  ],
  en: [
    { title: 'Morning herbs', meta: 'Mountain · dawn', tone: 'success', icon: icon(Leaf), content: 'Four daffodils gathered, two in fine shape.' },
    { title: 'Slime patrol', meta: 'Mines, floor 15', tone: 'primary', icon: icon(Sword), content: 'The nest is cleared — 12 slime harvested.' },
    { title: 'Deep shaft', meta: 'Mines, floor 55', tone: 'warning', icon: icon(Pickaxe), content: 'Two ladders snapped and the cart rail is loose.' },
    { title: 'Ghost ambush', meta: 'Mines, floor 81', tone: 'danger', icon: icon(Skull), content: 'Outmatched — retreat to the floor 75 elevator.' },
    { title: 'The foggy woods', meta: 'Trail unmapped', tone: 'muted', icon: icon(Footprints), content: 'No map, no plan — wait out the rain first.' },
  ],
}

const BARN_ITEMS: Record<Lang, StarTimelineProps['items']> = {
  zh: [
    { title: '拆除西墙', meta: '春 7 日 · 已完成', content: '烧焦的木料卸下来，留作壁炉的柴火。' },
    { title: '订购木料', meta: '春 8 日 · 已完成', content: '在罗宾木匠铺订下 120 块硬木。' },
    { title: '重铺地基', meta: '春 9 日 · 进行中', content: '加固地基，重排承重横梁。' },
    { title: '封顶上瓦', meta: '待定', tone: 'muted', content: '等雨季过去就动工。' },
  ],
  en: [
    { title: 'Tear down the west wall', meta: 'Spring 7 · done', content: 'The burnt timber comes off for firewood.' },
    { title: 'Order the lumber', meta: 'Spring 8 · done', content: '120 hardwood pieces booked at the carpenter.' },
    { title: 'Lay the new frame', meta: 'Spring 9 · in progress', content: 'Reinforce the base and re-set the beams.' },
    { title: 'Roof the barn', meta: 'unscheduled', tone: 'muted', content: 'Starts once the rain lets up.' },
  ],
}

const apiData = {
  zh: [
    { property: 'items', description: '事件清单：title 必填，content / meta 可选；tone 给桩头刷漆（primary 探索绿 / success 收获金 / warning 蜂蜜 / danger 赤陶 / muted 木灰），icon 覆写桩头上的空白圆点', type: 'StarTimelineItem[]', default: '-' },
    { property: 'pending', description: '末尾追加的待定节点内容；传入后最后一根实桩与它之间换成虚线', type: 'ReactNode', default: '-' },
    { property: 'mode', description: '条目挂靠方向：left 全部挂同一侧，alternate 左右交错在篱笆两侧', type: "'left' | 'alternate'", default: "'left'" },
    { property: 'aria-label', description: '整条篱笆线的无障碍名称，随 role="list" 播报', type: 'string', default: '-' },
  ],
  en: [
    { property: 'items', description: 'The events: title required, content / meta optional; tone repaints the post (primary farm green / success harvest gold / warning honey / danger terracotta / muted bare wood), icon overwrites the blank dot face.', type: 'StarTimelineItem[]', default: '-' },
    { property: 'pending', description: 'Content of the dashed, undated post hung at the end; the rail into it turns dashed.', type: 'ReactNode', default: '-' },
    { property: 'mode', description: 'Which side of the rail the copy hangs on: left keeps one column, alternate staggers both sides.', type: "'left' | 'alternate'", default: "'left'" },
    { property: 'aria-label', description: 'Accessible name of the whole fence, announced with the list role.', type: 'string', default: '-' },
  ],
}

const yearCode = `import { StarTimeline } from 'stardew-valley-ui'

export function FarmYear() {
  const seasons = [
    { title: 'Spring', content: 'Till the field, plant parsnips.', meta: 'Spring 1' },
    { title: 'Summer', content: 'Water the blueberries.', meta: 'Summer 1' },
    { title: 'Fall', content: 'Harvest the pumpkins.', meta: 'Fall 16' },
    { title: 'Winter', content: 'Fix the coop, plan next year.', meta: 'Winter 1' },
  ]

  return <StarTimeline items={seasons} aria-label="Farm year" />
}`

const guildCode = `import { Leaf, Skull, Sword } from 'lucide-react'
import { StarTimeline } from 'stardew-valley-ui'

export function GuildLog() {
  const posts = [
    { title: 'Morning herbs', tone: 'success', icon: <Leaf size={12} /> },
    { title: 'Slime patrol', tone: 'primary', icon: <Sword size={12} /> },
    {
      title: 'Ghost ambush',
      tone: 'danger',
      icon: <Skull size={12} />,
      content: 'Retreat to the floor 75 elevator.',
    },
  ]

  return <StarTimeline items={posts} aria-label="Guild log" />
}`

const barnCode = `import { useState } from 'react'
import { StarTimeline } from 'stardew-valley-ui'

export function BarnRepair() {
  // One state owns the layout; the button flips it.
  const [mode, setMode] = useState<'left' | 'alternate'>('alternate')
  const jobs = [
    { title: 'Tear down the west wall', meta: 'Spring 7 · done' },
    { title: 'Order the lumber', meta: 'Spring 8 · done' },
    { title: 'Lay the new frame', meta: 'Spring 9 · in progress' },
    { title: 'Roof the barn', meta: 'unscheduled', tone: 'muted' },
  ]

  return (
    <>
      <StarTimeline
        items={jobs}
        pending="Robin is still scheduling the rest…"
        mode={mode}
        aria-label="Barn repair"
      />
      <button type="button" onClick={() => setMode(mode === 'left' ? 'alternate' : 'left')}>
        Flip the layout
      </button>
    </>
  )
}`

function StarTimelineDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The barn slot flips its layout so alternate can be compared against left.
  const [barnMode, setBarnMode] = useState<'left' | 'alternate'>('alternate')
  const toc = t.toc.map((title, index) => ({ id: ['year', 'guild', 'barn', 'api'][index], title, level: 1 }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo
        id="year"
        title={t.demos[0][0]}
        description={t.demos[0][1]}
        code={yearCode}
      >
        <div style={{ width: '100%' }}>
          <StarTimeline items={YEAR_ITEMS[lang]} aria-label={t.yearLabel} />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="guild"
        title={t.demos[1][0]}
        description={t.demos[1][1]}
        code={guildCode}
      >
        <div style={{ width: '100%' }}>
          <StarTimeline items={GUILD_ITEMS[lang]} aria-label={t.guildLabel} />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="barn"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={barnCode}
        data={[{ label: t.modeValue, value: barnMode }]}
      >
        <div style={{ display: 'grid', gap: 16, width: '100%' }}>
          <StarTimeline
            items={BARN_ITEMS[lang]}
            pending={t.barnPending}
            mode={barnMode}
            aria-label={t.barnLabel}
          />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <StarNineSliceButton
              type="button"
              size="small"
              onClick={() => setBarnMode(barnMode === 'left' ? 'alternate' : 'left')}
            >
              {t.flipLayout}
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

export default StarTimelineDemoPage
