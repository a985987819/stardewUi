import { useEffect, useRef, useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarNineSliceButton, StarPopconfirm } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

const copy = {
  zh: {
    title: '气泡确认 Popconfirm',
    desc: '钉在触发器旁边的一张羊皮纸小条：点一下就弹出来问一句「真的要这么做吗」，确认与取消都在原地完成，不用跳页，也不用拉起整个弹窗。外框与按钮沿用 Popup 同族的阶梯像素画法；危险操作时确认键会换成赤陶色，提醒你三思。',
    toc: ['卖出确认', '危险确认', '受控与异步', 'API'],
    demos: [
      ['卖出确认', '卖出是每天都要做、但做错一次就心疼的操作：点「卖给皮埃尔」弹出气泡，title 一句话问清，description 补上价格和后果，确认键直接成交、取消键原地收回，全程不用跳页。onConfirm / onCancel 各自接到信号，data 面板里记下了最近一次选择；okText / cancelText 传中文文案，组件内置的英文 Confirm / Cancel 只是兜底。'],
      ['危险确认', 'danger 把确认键和气泡外框一起染成赤陶色，这是「砍掉老果树」级别的操作才有的待遇：title 直接开口问，description 把代价说清楚——19 个季度的收成，外加 250g 的树桩清理费。okText 自定义成「砍！」，短促有力；「饶它一命」就留在旁边，反悔永远来得及。'],
      ['受控与异步', 'open / onOpenChange 把气泡交给页面保管：点「打开出货箱」由页面 state 拉起气泡，确认后 okButtonProps 的 loading 先让确认键转起来，等结算完成才由页面把 open 合上——异步确认不会让气泡提前消失。Esc 视同取消、触发 onCancel；点气泡外面则只是安静收起，不算作任何回答。'],
    ],
    sellTrigger: '卖给皮埃尔',
    sellTitle: '把这袋防风草卖给皮埃尔？',
    sellDesc: '89 个防风草，报价 623g。等到夜里进出货箱，就只能按底价结算了。',
    sellOk: '卖给他',
    sellCancel: '再想想',
    sellDataLabel: '最近一次操作',
    chopTrigger: '砍掉老果树',
    chopTitle: '真的要砍掉这棵老苹果树？',
    chopDesc: '它已经结果 19 个季度，树桩清理还要另付 250g。斧头落下就没有反悔的机会了。',
    chopOk: '砍！',
    chopCancel: '饶它一命',
    chopDataLabel: '老果树处置',
    shipTrigger: '打开出货箱',
    shipTitle: '把背包里的货全部出货？',
    shipDesc: '出货箱会在夜里清空并按当日价格结算。按 Esc 或点气泡外面也能反悔。',
    shipOk: '全部出货',
    shipCancel: '先不出',
    stateLabel: '气泡状态',
    shipDataLabel: '出货进度',
    shipStateOpen: '开着',
    shipStateClosed: '关着',
    logIdle: '还没有选择',
    logSold: '已卖出：进账 623g',
    logKept: '先留着：明天再说',
    logChopped: '树倒了：木材 +12，心情 -1',
    logSpared: '果树平安：秋天还能再收一茬',
    shipIdle: '等待确认',
    shipWorking: '结算中…',
    shipDone: '已出货：今晚入账',
  },
  en: {
    title: 'Popconfirm',
    desc: 'A small parchment note pinned beside its trigger: one click pops the question "are you sure", and confirm or cancel both happen in place — no route change, no dialog to build. The frame and keys reuse Popup\'s stepped pixel drawing; on dangerous asks the confirm key turns terracotta so you think twice.',
    toc: ['Sell Confirm', 'Danger Confirm', 'Controlled & Async', 'API'],
    demos: [
      ['Sell Confirm', 'Selling is a daily action you only get wrong once: clicking "Sell to Pierre" raises the bubble, title asks in one line, description carries the price and the consequence. Confirm closes the deal on the spot, Cancel takes it back — the page never changes. onConfirm / onCancel each get their signal and the data panel logs the latest choice; okText / cancelText carry the copy, and the built-in Confirm / Cancel are only an English fallback.'],
      ['Danger Confirm', 'danger repaints the confirm key and the bubble frame in terracotta — the treatment reserved for "chop the old tree" decisions: title asks straight out, description spells the cost — nineteen seasons of harvests, plus a 250g stump fee. okText is customized to "Chop!", short and final; "Spare it" stays right beside it, and regret is always one click away.'],
      ['Controlled & Async', 'open / onOpenChange hand the bubble to the page: clicking "Open the bin" raises it from page state, confirming first spins the confirm key via okButtonProps loading, and only when the shipment settles does the page close open — an async confirm never drops the bubble early. Escape counts as a cancel and fires onCancel; clicking outside just puts the bubble away quietly, which is not an answer at all.'],
    ],
    sellTrigger: 'Sell to Pierre',
    sellTitle: 'Sell this crate of parsnips to Pierre?',
    sellDesc: '89 parsnips at 623g. Hold out for the shipping bin overnight and it pays the base rate.',
    sellOk: 'Sell them',
    sellCancel: 'Keep them',
    sellDataLabel: 'Latest action',
    chopTrigger: 'Chop the old tree',
    chopTitle: 'Really fell the old apple tree?',
    chopDesc: 'It has given fruit for 19 seasons, and the stump clearing costs another 250g. Once the axe lands there is no undo.',
    chopOk: 'Chop!',
    chopCancel: 'Spare it',
    chopDataLabel: 'Old tree verdict',
    shipTrigger: 'Open the bin',
    shipTitle: 'Ship everything in the backpack?',
    shipDesc: 'The bin empties overnight and pays at today\'s prices. Escape or a click outside the bubble still backs out.',
    shipOk: 'Ship it all',
    shipCancel: 'Not yet',
    stateLabel: 'Bubble state',
    shipDataLabel: 'Shipment',
    shipStateOpen: 'open',
    shipStateClosed: 'closed',
    logIdle: 'No choice yet',
    logSold: 'Sold: 623g received',
    logKept: 'Kept the crate: decide tomorrow',
    logChopped: 'Tree felled: wood +12, mood -1',
    logSpared: 'Tree spared: one more harvest in autumn',
    shipIdle: 'Awaiting confirm',
    shipWorking: 'Settling…',
    shipDone: 'Shipped: paid tonight',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  sellTrigger: string
  sellTitle: string
  sellDesc: string
  sellOk: string
  sellCancel: string
  sellDataLabel: string
  chopTrigger: string
  chopTitle: string
  chopDesc: string
  chopOk: string
  chopCancel: string
  chopDataLabel: string
  shipTrigger: string
  shipTitle: string
  shipDesc: string
  shipOk: string
  shipCancel: string
  stateLabel: string
  shipDataLabel: string
  shipStateOpen: string
  shipStateClosed: string
  logIdle: string
  logSold: string
  logKept: string
  logChopped: string
  logSpared: string
  shipIdle: string
  shipWorking: string
  shipDone: string
}>

const apiData = {
  zh: [
    { property: 'title', description: '气泡里的问题，加粗显示，同时作为气泡的无障碍名称（必填）', type: 'ReactNode', default: '-' },
    { property: 'description', description: '问题下方的次级说明——代价与后果', type: 'ReactNode', default: '-' },
    { property: 'open', description: '受控可见性；不传则由气泡自持状态', type: 'boolean', default: '-' },
    { property: 'defaultOpen', description: '非受控模式的初始可见性', type: 'boolean', default: 'false' },
    { property: 'onOpenChange', description: '气泡想改变可见性时上报（打开、确认、取消、Esc、点外部）', type: '(open: boolean) => void', default: '-' },
    { property: 'onConfirm', description: '点击确认键后、气泡关闭前触发', type: '() => void', default: '-' },
    { property: 'onCancel', description: '点击取消键或按 Esc 后、气泡关闭前触发', type: '() => void', default: '-' },
    { property: 'okText', description: '确认键文案', type: 'string', default: "'Confirm'" },
    { property: 'cancelText', description: '取消键文案', type: 'string', default: "'Cancel'" },
    { property: 'okButtonProps', description: '透传给确认键的额外 props（如异步确认的 loading）', type: 'Omit<StarNineSliceButtonProps, "children">', default: '-' },
    { property: 'cancelButtonProps', description: '透传给取消键的额外 props', type: 'Omit<StarNineSliceButtonProps, "children">', default: '-' },
    { property: 'danger', description: '危险确认：外框与确认键换成赤陶色', type: 'boolean', default: 'false' },
    { property: 'placement', description: '气泡停在触发器的哪一侧，同 Popup 的 12 个方位', type: 'StarPopconfirmPlacement', default: "'top'" },
    { property: 'disabled', description: '停用整个气泡：触发器不再弹出', type: 'boolean', default: 'false' },
    { property: 'children', description: '触发器元素，其自身 onClick 仍会先执行', type: 'ReactNode', default: '-' },
    { property: 'aria-label', description: '覆盖由 title 派生的气泡无障碍名称', type: 'string', default: '-' },
  ],
  en: [
    { property: 'title', description: 'The question, bold, and the bubble\'s accessible name. Required.', type: 'ReactNode', default: '-' },
    { property: 'description', description: 'Secondary line under the question — the cost and the consequence.', type: 'ReactNode', default: '-' },
    { property: 'open', description: 'Controlled visibility; omit to let the bubble own it.', type: 'boolean', default: '-' },
    { property: 'defaultOpen', description: 'Starting visibility for the uncontrolled mode.', type: 'boolean', default: 'false' },
    { property: 'onOpenChange', description: 'Reported whenever the bubble wants to change visibility (open, confirm, cancel, Esc, outside click).', type: '(open: boolean) => void', default: '-' },
    { property: 'onConfirm', description: 'Fired by the confirm key, right before the bubble closes.', type: '() => void', default: '-' },
    { property: 'onCancel', description: 'Fired by the cancel key and by Escape, right before the bubble closes.', type: '() => void', default: '-' },
    { property: 'okText', description: 'Label of the confirm key.', type: 'string', default: "'Confirm'" },
    { property: 'cancelText', description: 'Label of the cancel key.', type: 'string', default: "'Cancel'" },
    { property: 'okButtonProps', description: 'Extra props merged onto the confirm key (e.g. loading for async confirms).', type: 'Omit<StarNineSliceButtonProps, "children">', default: '-' },
    { property: 'cancelButtonProps', description: 'Extra props merged onto the cancel key.', type: 'Omit<StarNineSliceButtonProps, "children">', default: '-' },
    { property: 'danger', description: 'Dangerous ask: frame and confirm key turn terracotta.', type: 'boolean', default: 'false' },
    { property: 'placement', description: 'Which side of the trigger the bubble parks on; the 12 Popup placements.', type: 'StarPopconfirmPlacement', default: "'top'" },
    { property: 'disabled', description: 'Parks the whole thing: the trigger stops raising the bubble.', type: 'boolean', default: 'false' },
    { property: 'children', description: 'The trigger element; its own onClick still runs first.', type: 'ReactNode', default: '-' },
    { property: 'aria-label', description: 'Overrides the accessible name derived from title.', type: 'string', default: '-' },
  ],
}

const sellCode = `import { useState } from 'react'
import { StarNineSliceButton, StarPopconfirm } from 'stardew-valley-ui'

export function SellCrops() {
  const [receipt, setReceipt] = useState('No choice yet')

  return (
    <StarPopconfirm
      title="Sell this crate to Pierre?"
      description="89 parsnips at 623g. The shipping bin pays the base rate overnight."
      okText="Sell them"
      cancelText="Keep them"
      onConfirm={() => setReceipt('Sold: 623g received')}
      onCancel={() => setReceipt('Kept the crate')}
    >
      <StarNineSliceButton variant="primary">Sell to Pierre</StarNineSliceButton>
    </StarPopconfirm>
  )
}`

const chopCode = `import { StarNineSliceButton, StarPopconfirm } from 'stardew-valley-ui'

export function OldTree() {
  return (
    <StarPopconfirm
      danger
      title="Really fell the old apple tree?"
      description="19 seasons of harvests, plus a 250g stump fee. No undo once the axe lands."
      okText="Chop!"
      cancelText="Spare it"
      onConfirm={() => console.log('tree felled')}
      onCancel={() => console.log('tree spared')}
    >
      <StarNineSliceButton variant="danger">Chop the old tree</StarNineSliceButton>
    </StarPopconfirm>
  )
}`

const shipCode = `import { useState } from 'react'
import { StarNineSliceButton, StarPopconfirm } from 'stardew-valley-ui'

export function ShippingBin() {
  // The page owns the bubble, so the confirm can turn async before it closes.
  const [open, setOpen] = useState(false)
  const [settling, setSettling] = useState(false)

  const handleConfirm = () => {
    setSettling(true)
    window.setTimeout(() => {
      setSettling(false)
      setOpen(false)
    }, 900)
  }

  return (
    <StarPopconfirm
      open={open}
      onOpenChange={setOpen}
      title="Ship everything in the backpack?"
      description="The bin empties overnight at today's prices. Esc or an outside click backs out."
      okText="Ship it all"
      cancelText="Not yet"
      okButtonProps={{ loading: settling }}
      onConfirm={handleConfirm}
    >
      <StarNineSliceButton onClick={() => setOpen(true)}>Open the bin</StarNineSliceButton>
    </StarPopconfirm>
  )
}`

type SellVerdict = 'sold' | 'kept' | null
type ChopVerdict = 'chopped' | 'spared' | null
type ShipState = 'idle' | 'shipping' | 'done'

function StarPopconfirmDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]

  // Each slot keeps its own outcome so the data panel can mirror the callbacks.
  const [sellVerdict, setSellVerdict] = useState<SellVerdict>(null)
  const [chopVerdict, setChopVerdict] = useState<ChopVerdict>(null)
  const [shipOpen, setShipOpen] = useState(false)
  const [shipState, setShipState] = useState<ShipState>('idle')
  const shipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (shipTimerRef.current) clearTimeout(shipTimerRef.current)
  }, [])

  // Controlled + async: the confirm key spins until the "settlement" lands,
  // and only then does the page close the bubble.
  const handleShipConfirm = () => {
    setShipState('shipping')
    shipTimerRef.current = setTimeout(() => {
      setShipState('done')
      setShipOpen(false)
    }, 900)
  }

  const sellValue =
    sellVerdict === 'sold' ? t.logSold : sellVerdict === 'kept' ? t.logKept : t.logIdle
  const chopValue =
    chopVerdict === 'chopped' ? t.logChopped : chopVerdict === 'spared' ? t.logSpared : t.logIdle
  const shipValue =
    shipState === 'shipping' ? t.shipWorking : shipState === 'done' ? t.shipDone : t.shipIdle

  const toc = t.toc.map((title, index) => ({
    id: ['sell', 'danger', 'controlled', 'api'][index],
    title,
    level: 1,
  }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo
        id="sell"
        title={t.demos[0][0]}
        description={t.demos[0][1]}
        code={sellCode}
        data={[{ label: t.sellDataLabel, value: sellValue }]}
      >
        <StarPopconfirm
          title={t.sellTitle}
          description={t.sellDesc}
          okText={t.sellOk}
          cancelText={t.sellCancel}
          onConfirm={() => setSellVerdict('sold')}
          onCancel={() => setSellVerdict('kept')}
        >
          <StarNineSliceButton type="button" variant="primary">
            {t.sellTrigger}
          </StarNineSliceButton>
        </StarPopconfirm>
      </StarComponentDemo>
      <StarComponentDemo
        id="danger"
        title={t.demos[1][0]}
        description={t.demos[1][1]}
        code={chopCode}
        data={[{ label: t.chopDataLabel, value: chopValue }]}
      >
        <StarPopconfirm
          danger
          title={t.chopTitle}
          description={t.chopDesc}
          okText={t.chopOk}
          cancelText={t.chopCancel}
          onConfirm={() => setChopVerdict('chopped')}
          onCancel={() => setChopVerdict('spared')}
        >
          <StarNineSliceButton type="button" variant="danger">
            {t.chopTrigger}
          </StarNineSliceButton>
        </StarPopconfirm>
      </StarComponentDemo>
      <StarComponentDemo
        id="controlled"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={shipCode}
        data={[
          { label: t.stateLabel, value: shipOpen ? t.shipStateOpen : t.shipStateClosed },
          { label: t.shipDataLabel, value: shipValue },
        ]}
      >
        <StarPopconfirm
          open={shipOpen}
          onOpenChange={setShipOpen}
          title={t.shipTitle}
          description={t.shipDesc}
          okText={t.shipOk}
          cancelText={t.shipCancel}
          okButtonProps={{ loading: shipState === 'shipping' }}
          onConfirm={handleShipConfirm}
        >
          <StarNineSliceButton type="button" onClick={() => setShipOpen(true)}>
            {t.shipTrigger}
          </StarNineSliceButton>
        </StarPopconfirm>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable title="Popconfirm API" data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarPopconfirmDemoPage
