import { useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarNineSliceButton, StarStatistic } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

const copy = {
  zh: {
    title: '统计数值 Statistic',
    desc: '钉在展示框里的数值牌：标题在上、数字居中，前缀标记与后缀单位小一号陪衬。数字用像素字体放大并按千分位分组，精度固定位数；字符串原样上牌，Infinity 也写得下。牌子是 DisplayFrame 同族的自发光羊皮纸，夜里也认得清。',
    toc: ['金币结算', 'tone 语义色', '加载占位', 'API'],
    demos: [
      ['金币结算', '出货台账的两行：资产负债牌用 prefix 挂上金币菱形、suffix 标上单位 G，value 1234567 自动按千分位分组；西瓜均价牌 precision={2} 把小数固定成两位——9876.5 显示成 9,876.50。分组与精度互不冲突，separator={false} 可以把分组关掉，让数字按原样落牌。'],
      ['tone 语义色', 'tone 只给数字换墨色：gold 的收成数字用金色（--color-secondary），danger 的支出用赤陶色（--color-danger），primary 的目标数用深绿——牌子本身保持羊皮纸材质，语义全在数字上。捕鱼连击牌 value 传的是字符串 "∞"，原样透传不参与分组，说明非数字的战报也能钉上牌。'],
      ['加载占位', '台账夜间结算时数字未到：loading 开着，数值位置由一枚 Skeleton 条占住，牌子的高度不变，数字到位时不跳动。点一下「看结算结果」让骨架退场、真实数字落牌；再点一下「回到结算中」可以反复演示。整块牌子 loading 时带 aria-busy，读屏器知道数值还没就位。'],
    ],
    balanceTitle: '当前资产',
    balanceLabel: '金币余额',
    melonTitle: '西瓜均价',
    harvestTitle: '本季收成',
    harvestUnit: ' 筐',
    spentTitle: '种子支出',
    targetTitle: '献祭目标',
    streakTitle: '捕鱼连击',
    ledgerTitle: '夜间销售',
    loadingLabel: '台账状态',
    loadingOn: '结算中',
    loadingOff: '已入账',
    loadingReveal: '看结算结果',
    loadingHide: '回到结算中',
  },
  en: {
    title: 'Statistic',
    desc: 'A stat plate nailed to the page: caption on top, digits in the middle, with a small prefix mark and unit standing beside. Numbers come in large pixel type, grouped in thousands, with precision fixed to the exact decimal count; a string value lands on the plate untouched, Infinity included. The plate is the DisplayFrame family\'s self-lit parchment, legible at night too.',
    toc: ['Gold Ledger', 'Semantic Tones', 'Loading Placeholder', 'API'],
    demos: [
      ['Gold Ledger', 'Two lines of the shipping ledger: the balance plate hangs the gold diamond off prefix and marks the unit with suffix G, while value 1234567 is grouped in thousands automatically; the melon-average plate pins the decimals with precision={2} — 9876.5 lands as 9,876.50. Grouping and precision do not fight each other, and separator={false} turns grouping off so the digits land exactly as written.'],
      ['Semantic Tones', 'tone only re-inks the digits: the harvest number goes gold (--color-secondary), the spending goes terracotta (--color-danger), the target goes deep green — the plate itself stays parchment, so all the semantics ride on the numerals. The fishing-streak plate passes value as the string "∞", untouched and ungrouped, which is how a non-numeric battle report still gets pinned up.'],
      ['Loading Placeholder', 'While the nightly ledger settles, the digits have not arrived: with loading on, a Skeleton block props up the value slot, the plate keeps its height, and nothing jumps when the real number lands. Click "Reveal the ledger" to let the skeleton leave and the digits arrive; click "Back to settling" to stage it again. The plate carries aria-busy while loading, so a screen reader knows the figure is not in yet.'],
    ],
    balanceTitle: 'Balance',
    balanceLabel: 'Gold on hand',
    melonTitle: 'Melon average',
    harvestTitle: 'Harvested',
    harvestUnit: ' crates',
    spentTitle: 'Spent on seeds',
    targetTitle: 'Bundle target',
    streakTitle: 'Catch streak',
    ledgerTitle: 'Overnight sales',
    loadingLabel: 'Ledger state',
    loadingOn: 'Settling',
    loadingOff: 'Posted',
    loadingReveal: 'Reveal the ledger',
    loadingHide: 'Back to settling',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  balanceTitle: string
  balanceLabel: string
  melonTitle: string
  harvestTitle: string
  harvestUnit: string
  spentTitle: string
  targetTitle: string
  streakTitle: string
  ledgerTitle: string
  loadingLabel: string
  loadingOn: string
  loadingOff: string
  loadingReveal: string
  loadingHide: string
}>

const apiData = {
  zh: [
    { property: 'value', description: '钉在牌上的数值；传字符串时原样透传（如 "∞"）（必填）', type: 'number | string', default: '-' },
    { property: 'precision', description: '固定小数位数，不足补零、超出截断', type: 'number', default: '-' },
    { property: 'prefix', description: '数字前的小标记，如金币菱形', type: 'ReactNode', default: '-' },
    { property: 'suffix', description: '数字后的小单位，如 G', type: 'ReactNode', default: '-' },
    { property: 'title', description: '数字上方的标题行，兼作牌子的无障碍名称', type: 'ReactNode', default: '-' },
    { property: 'tone', description: '数字的墨色：default 羊皮纸墨、gold 金色、primary 深绿、danger 赤陶', type: "'default' | 'gold' | 'primary' | 'danger'", default: "'default'" },
    { property: 'separator', description: '整数部分按千分位分组', type: 'boolean', default: 'true' },
    { property: 'loading', description: '数值位置由 Skeleton 占位，整牌带 aria-busy', type: 'boolean', default: 'false' },
    { property: 'aria-label', description: '覆盖由 title 派生的无障碍名称', type: 'string', default: '-' },
  ],
  en: [
    { property: 'value', description: 'The figure pinned on the plate; a string passes through untouched (e.g. "∞"). Required.', type: 'number | string', default: '-' },
    { property: 'precision', description: 'Fixed decimal places — padded when short, trimmed when long.', type: 'number', default: '-' },
    { property: 'prefix', description: 'Small mark before the digits, e.g. the gold diamond.', type: 'ReactNode', default: '-' },
    { property: 'suffix', description: 'Small unit after the digits, e.g. G.', type: 'ReactNode', default: '-' },
    { property: 'title', description: 'Caption row above the digits; doubles as the plate\'s accessible name.', type: 'ReactNode', default: '-' },
    { property: 'tone', description: 'Ink of the digits: default parchment ink, gold, deep green, danger terracotta.', type: "'default' | 'gold' | 'primary' | 'danger'", default: "'default'" },
    { property: 'separator', description: 'Groups the integer part in thousands.', type: 'boolean', default: 'true' },
    { property: 'loading', description: 'Props the value slot with a Skeleton; the plate goes aria-busy.', type: 'boolean', default: 'false' },
    { property: 'aria-label', description: 'Overrides the accessible name derived from title.', type: 'string', default: '-' },
  ],
}

const ledgerCode = `import { StarStatistic } from 'stardew-valley-ui'

export function GoldLedger() {
  return (
    <>
      {/* Grouped by default: 1,234,567 */}
      <StarStatistic title="Balance" value={1234567} prefix="♦" suffix="G" />
      {/* precision pins two decimals: 9,876.50 */}
      <StarStatistic title="Melon average" value={9876.5} precision={2} suffix="G" />
      {/* separator={false} keeps the raw digits: 12000.00 */}
      <StarStatistic title="Bin total" value={12000} precision={2} separator={false} />
    </>
  )
}`

const toneCode = `import { StarStatistic } from 'stardew-valley-ui'

export function SeasonReport() {
  return (
    <>
      {/* Harvests read gold */}
      <StarStatistic title="Harvested" value={891} suffix=" crops" tone="gold" />
      {/* Spending reads terracotta */}
      <StarStatistic title="Spent" value={4200} prefix="-" suffix="G" tone="danger" />
      {/* Bundle targets read green */}
      <StarStatistic title="Bundle target" value={6} suffix=" items" tone="primary" />
      {/* Non-numeric reports pass through as strings */}
      <StarStatistic title="Catch streak" value="∞" tone="primary" />
    </>
  )
}`

const loadingCode = `import { useState } from 'react'
import { StarNineSliceButton, StarStatistic } from 'stardew-valley-ui'

export function NightlyLedger() {
  // The ledger "settles" on demand so the skeleton plate is easy to see.
  const [loading, setLoading] = useState(true)

  return (
    <>
      <StarNineSliceButton size="small" onClick={() => setLoading(!loading)}>
        Toggle the ledger
      </StarNineSliceButton>
      <StarStatistic title="Overnight sales" value={22044} suffix="G" loading={loading} />
    </>
  )
}`

function StarStatisticDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The ledger slot stages the nightly settle so the skeleton can be watched
  // arriving and leaving on demand.
  const [ledgerLoading, setLedgerLoading] = useState(true)
  const toc = t.toc.map((title, index) => ({
    id: ['ledger', 'tone', 'loading', 'api'][index],
    title,
    level: 1,
  }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo
        id="ledger"
        title={t.demos[0][0]}
        description={t.demos[0][1]}
        code={ledgerCode}
        data={[{ label: t.balanceLabel, value: '1,234,567 G' }]}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <StarStatistic title={t.balanceTitle} value={1234567} prefix="♦" suffix="G" />
          <StarStatistic title={t.melonTitle} value={9876.5} precision={2} suffix="G" />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="tone"
        title={t.demos[1][0]}
        description={t.demos[1][1]}
        code={toneCode}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, width: '100%' }}>
          <StarStatistic title={t.harvestTitle} value={891} suffix={t.harvestUnit} tone="gold" />
          <StarStatistic title={t.spentTitle} value={4200} prefix="-" suffix="G" tone="danger" />
          <StarStatistic title={t.targetTitle} value={6} suffix="/30" tone="primary" />
          <StarStatistic title={t.streakTitle} value="∞" tone="primary" />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="loading"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={loadingCode}
        data={[{ label: t.loadingLabel, value: ledgerLoading ? t.loadingOn : t.loadingOff }]}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', width: '100%' }}>
          <StarStatistic title={t.ledgerTitle} value={22044} suffix="G" loading={ledgerLoading} />
          <StarNineSliceButton
            type="button"
            size="small"
            onClick={() => setLedgerLoading(!ledgerLoading)}
          >
            {ledgerLoading ? t.loadingReveal : t.loadingHide}
          </StarNineSliceButton>
        </div>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable title="Statistic API" data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarStatisticDemoPage
