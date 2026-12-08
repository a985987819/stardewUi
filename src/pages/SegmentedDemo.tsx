import { useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarSegmented } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

type ToolId = 'hoe' | 'can' | 'scythe' | 'axe'
type FarmView = 'crops' | 'barn' | 'mines'

const copy = {
  zh: {
    title: '分段控制 Segmented',
    desc: '一段木质滑轨上的分段选择器：羊皮纸指示块滑到哪一格，哪件工具就握在手里。点击任意一格直接换装，←→↑↓ 方向键沿滑轨逐格移动，disabled 的格子会被整个滑过去。',
    toc: ['工具轮盘', '尺寸与禁用', '受控视图', 'API'],
    demos: [
      ['工具轮盘', '木质滑轨上刻着四件农具：锄头、水壶、镰刀、斧头。点击任意一格，羊皮纸指示块就沿滑轨滑过去——只动 transform，所以是满帧的滑动；选中项的墨字落在羊皮纸上，其余墨字留在木头上。onChange 只在真正换装时触发一次，重复点同一件工具不会再报。'],
      ['尺寸与禁用', 'size 决定整条滑轨的高度与字号。disabled 既能让单个格子缺货（皮埃尔的冬季种子卖完了，方向键也会整个跳过它），也能让整条货架冬季歇业——整轨降饱和、aria-disabled 同步播报，但保留最后一次的选中位置供人查看。'],
      ['受控视图', '传 value 即受控：滑轨只负责报数，农场看板由页面状态统一保管。这里用它切换作物棚 / 牲口棚 / 矿洞三块看板——指示块滑到哪块牌子，下面的报告就换成哪块田的。'],
    ],
    hoeLabel: '锄头',
    canLabel: '水壶',
    scytheLabel: '镰刀',
    axeLabel: '斧头',
    beltLabel: '工具轮盘',
    toolValue: '手里的工具',
    toolNotes: {
      hoe: '挥一下锄头，刨开门前四格田土。',
      can: '灌满水壶，给今天刚种下的防风草浇水。',
      scythe: '镰刀扫过，收割成熟的小麦和干草。',
      axe: '斧头劈开农场边缘的枯木，省得挡路。',
    },
    shelfLabel: '种子货架',
    shelfSeeds: '春季种子',
    shelfSapling: '果树苗',
    shelfWinter: '冬季种子',
    seasonLabel: '季节看板',
    spring: '春季',
    summer: '夏季',
    fall: '秋季',
    closedLabel: '打烊的货架',
    closedA: '鸡蛋',
    closedB: '蛋黄酱',
    viewLabel: '农场看板',
    viewValue: '当前看板',
    viewCrops: '作物棚',
    viewBarn: '牲口棚',
    viewMines: '矿洞',
    viewCopy: {
      crops: '防风草第 3 天：12/12 已浇水，明天不用管。',
      barn: '两头奶牛都已抚摸喂食，今天产出 6 罐牛奶。',
      mines: '矿洞电梯修到了第 55 层，今晚带着镐下去。',
    },
  },
  en: {
    title: 'Segmented',
    desc: 'A segmented control carved into a wooden rail: whichever slice the parchment block slides to is the tool in your hand. Click any slice to swap, walk the rail with the arrow keys, and disabled slices are skipped entirely.',
    toc: ['Tool Belt', 'Sizes & Disabled', 'Controlled View', 'API'],
    demos: [
      ['Tool Belt', 'Four farm tools carved into one wooden rail: hoe, watering can, scythe, axe. Click a slice and the parchment block skates along the groove — transform only, so it rides at full frame rate; the selected label prints in ink on the parchment while the rest stay carved into the wood. onChange fires once per real swap; re-clicking the same tool stays silent.'],
      ['Sizes & Disabled', 'size sets the height and type scale of the whole rail. disabled can freeze a single slice (Pierre sold out of winter seeds — the arrow keys jump over it too) or close the whole shelf for winter: the rail drains of colour, aria-disabled announces it, and the last selection is kept for inspection.'],
      ['Controlled View', 'Pass value to control it: the rail only reports, and the page state owns the farm board. Here it flips between the crops shed, the barn, and the mines — wherever the block lands, the report below follows.'],
    ],
    hoeLabel: 'Hoe',
    canLabel: 'Watering can',
    scytheLabel: 'Scythe',
    axeLabel: 'Axe',
    beltLabel: 'Tool belt',
    toolValue: 'Tool in hand',
    toolNotes: {
      hoe: 'Swing the hoe to till four tiles of soil.',
      can: 'Fill the can and water the parsnips you planted today.',
      scythe: 'Sweep the scythe to cut ripe wheat and hay.',
      axe: 'Chop the deadwood off the farm edge to clear the path.',
    },
    shelfLabel: 'Seed shelf',
    shelfSeeds: 'Spring seeds',
    shelfSapling: 'Sapling',
    shelfWinter: 'Winter seeds',
    seasonLabel: 'Season board',
    spring: 'Spring',
    summer: 'Summer',
    fall: 'Fall',
    closedLabel: 'Closed shelf',
    closedA: 'Eggs',
    closedB: 'Mayonnaise',
    viewLabel: 'Farm board',
    viewValue: 'Current board',
    viewCrops: 'Crops',
    viewBarn: 'Barn',
    viewMines: 'Mines',
    viewCopy: {
      crops: 'Parsnips, day 3: 12/12 watered, nothing to do tomorrow.',
      barn: 'Both cows petted and fed; 6 jars of milk today.',
      mines: 'The mine elevator reaches floor 55 — take the pickaxe down tonight.',
    },
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  hoeLabel: string
  canLabel: string
  scytheLabel: string
  axeLabel: string
  beltLabel: string
  toolValue: string
  toolNotes: Record<ToolId, string>
  shelfLabel: string
  shelfSeeds: string
  shelfSapling: string
  shelfWinter: string
  seasonLabel: string
  spring: string
  summer: string
  fall: string
  closedLabel: string
  closedA: string
  closedB: string
  viewLabel: string
  viewValue: string
  viewCrops: string
  viewBarn: string
  viewMines: string
  viewCopy: Record<FarmView, string>
}>

const apiData = {
  zh: [
    { property: 'options', description: '每个分段的文案与取值；字符串会被同时当作 label 与 value 使用', type: 'StarSegmentedOption[] | string[]', default: '-' },
    { property: 'value', description: '受控当前值；不传则由组件自持状态', type: 'string', default: '-' },
    { property: 'defaultValue', description: '非受控模式的初始选中值', type: 'string', default: '-' },
    { property: 'onChange', description: '选中值变化时触发；点在已选分段不会重复触发', type: '(value: string) => void', default: '-' },
    { property: 'disabled', description: '禁用整条滑轨：所有分段不可选，外观降饱和', type: 'boolean', default: 'false' },
    { property: 'size', description: '滑轨的高度与字号', type: "'small' | 'medium'", default: "'medium'" },
    { property: 'aria-label', description: '整组的无障碍名称，随 role="radiogroup" 播报', type: 'string', default: '-' },
  ],
  en: [
    { property: 'options', description: 'The slices; a bare string is used as both its label and value.', type: 'StarSegmentedOption[] | string[]', default: '-' },
    { property: 'value', description: 'Controlled value; omit to let the rail own it.', type: 'string', default: '-' },
    { property: 'defaultValue', description: 'Starting selection for the uncontrolled mode.', type: 'string', default: '-' },
    { property: 'onChange', description: 'Fires once per real swap; a click on the selected slice stays silent.', type: '(value: string) => void', default: '-' },
    { property: 'disabled', description: 'Disables every slice and mutes the rail.', type: 'boolean', default: 'false' },
    { property: 'size', description: 'Height and type scale of the rail.', type: "'small' | 'medium'", default: "'medium'" },
    { property: 'aria-label', description: 'Accessible name announced with the radiogroup role.', type: 'string', default: '-' },
  ],
}

const wheelCode = `import { StarSegmented } from 'stardew-valley-ui'

export function ToolBelt() {
  // The belt owns its state; onChange reports the tool you swapped to.
  return (
    <StarSegmented
      defaultValue="hoe"
      aria-label="Tool belt"
      onChange={(tool) => console.log(tool)}
      options={[
        { label: 'Hoe', value: 'hoe' },
        { label: 'Watering can', value: 'can' },
        { label: 'Scythe', value: 'scythe' },
        { label: 'Axe', value: 'axe' },
      ]}
    />
  )
}`

const sizesCode = `import { StarSegmented } from 'stardew-valley-ui'

export function SeedShop() {
  return (
    <>
      {/* medium by default; Pierre sold out of the winter seeds */}
      <StarSegmented
        defaultValue="seeds"
        aria-label="Seed shelf"
        options={[
          { label: 'Spring seeds', value: 'seeds' },
          { label: 'Sapling', value: 'sapling' },
          { label: 'Winter seeds', value: 'winter', disabled: true },
        ]}
      />
      {/* small scale for dense toolbars */}
      <StarSegmented
        size="small"
        defaultValue="spring"
        aria-label="Season board"
        options={['spring', 'summer', 'fall']}
      />
      {/* the whole shelf is closed for the night */}
      <StarSegmented
        defaultValue="eggs"
        aria-label="Closed shelf"
        options={['eggs', 'mayonnaise']}
        disabled
      />
    </>
  )
}`

const controlledCode = `import { useState } from 'react'
import { StarSegmented } from 'stardew-valley-ui'

export function FarmBoard() {
  // One state owns the view; the rail only reports the switch.
  const [view, setView] = useState('crops')

  return (
    <StarSegmented
      value={view}
      onChange={setView}
      aria-label="Farm board"
      options={[
        { label: 'Crops', value: 'crops' },
        { label: 'Barn', value: 'barn' },
        { label: 'Mines', value: 'mines' },
      ]}
    />
  )
}`

function StarSegmentedDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The tool belt reports into page state, so the note under the rail can
  // narrate whichever tool the parchment block slid to.
  const [tool, setTool] = useState<ToolId>('hoe')
  // The controlled slot keeps the board view; the rail only reports it.
  const [view, setView] = useState<FarmView>('crops')
  // The rail reports a plain string; the demo narrows it to the known ids.
  const applyTool = (next: string) => setTool(next as ToolId)
  const applyView = (next: string) => setView(next as FarmView)
  const toc = t.toc.map((title, index) => ({ id: ['wheel', 'sizes', 'controlled', 'api'][index], title, level: 1 }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo
        id="wheel"
        title={t.demos[0][0]}
        description={t.demos[0][1]}
        code={wheelCode}
        data={[{ label: t.toolValue, value: tool }]}
      >
        <div style={{ display: 'grid', gap: 12, width: 'min(100%, 460px)' }}>
          <StarSegmented
            options={[
              { label: t.hoeLabel, value: 'hoe' },
              { label: t.canLabel, value: 'can' },
              { label: t.scytheLabel, value: 'scythe' },
              { label: t.axeLabel, value: 'axe' },
            ]}
            defaultValue="hoe"
            aria-label={t.beltLabel}
            onChange={applyTool}
          />
          <output style={{ fontFamily: 'var(--font-pixel)', fontSize: 13 }}>
            {t.toolNotes[tool]}
          </output>
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="sizes"
        title={t.demos[1][0]}
        description={t.demos[1][1]}
        code={sizesCode}
      >
        <div style={{ display: 'grid', gap: 12, width: 'min(100%, 460px)' }}>
          <StarSegmented
            size="medium"
            options={[
              { label: t.shelfSeeds, value: 'seeds' },
              { label: t.shelfSapling, value: 'sapling' },
              { label: t.shelfWinter, value: 'winter', disabled: true },
            ]}
            defaultValue="seeds"
            aria-label={t.shelfLabel}
          />
          <StarSegmented
            size="small"
            options={[t.spring, t.summer, t.fall]}
            defaultValue={t.spring}
            aria-label={t.seasonLabel}
          />
          <StarSegmented
            options={[t.closedA, t.closedB]}
            defaultValue={t.closedA}
            disabled
            aria-label={t.closedLabel}
          />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="controlled"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={controlledCode}
        data={[{ label: t.viewValue, value: view }]}
      >
        <div style={{ display: 'grid', gap: 12, width: 'min(100%, 460px)' }}>
          <StarSegmented
            value={view}
            onChange={applyView}
            options={[
              { label: t.viewCrops, value: 'crops' },
              { label: t.viewBarn, value: 'barn' },
              { label: t.viewMines, value: 'mines' },
            ]}
            aria-label={t.viewLabel}
          />
          <output style={{ fontFamily: 'var(--font-pixel)', fontSize: 13 }}>
            {t.viewCopy[view]}
          </output>
        </div>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarSegmentedDemoPage
