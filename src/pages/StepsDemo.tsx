import { useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarNineSliceButton, StarSteps } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

const copy = {
  zh: {
    title: '步骤条 Steps',
    desc: '钉在路边的一排木牌路标：走完的牌子刻着绿勾，脚下的牌子亮着羊皮纸（出错时换成红圈红 ×），前面的牌子还标着号。牌子之间的路，走完的用绿色铺实，没走的留着像素虚线。',
    toc: ['捐献流程', '错误与重试', '竖排与可点击', 'API'],
    demos: [
      ['捐献流程', '社区中心的捐献流程：收集 → 捐献 → 修复 → 庆祝。current 指到哪块牌子，之前的路全部铺绿、节点刻勾，之后的牌子保持灰色虚线；aria-current="step" 会告诉读屏器你正站在哪块牌子前。这里一条已经走到「修复」，一条还停在「收集」。'],
      ['错误与重试', 'status="error" 把整条流程的当前步骤染成错误态：节点换成红圈红 ×，标题也转红——修复环节铁锭不够，房间修不下去。点「重试修复」把状态切回 process，红 × 退场、流程继续；再点「再弄坏一次」可以重新演示。items[].status 还能把任意一块牌子单独钉成错误，不用挪动 current。'],
      ['竖排与可点击', 'direction="vertical" 把路标竖排成登山道。传 onChange 后每块牌子都可以点——点击即把计划跳到那一步，点在当前牌子不会触发；这里由页面状态保管 current，点牌子时 data 面板里的下标会跟着跳。'],
    ],
    flowLabel: '社区中心捐献流程',
    collect: '收集',
    donate: '捐献',
    repair: '修复',
    celebrate: '庆祝',
    collectDesc: '在镇上采齐应季的采集品',
    donateDesc: '把物品放进金色献祭包',
    repairDesc: '祝尼魔修好破损的房间',
    celebrateDesc: '礼堂亮起，大门重新打开',
    repairStatusLabel: '修复工程',
    statusValue: '流程状态',
    retry: '重试修复',
    breakIt: '再弄坏一次',
    planLabel: '修复工程清单',
    planValue: '当前停在',
  },
  en: {
    title: 'Steps',
    desc: 'A row of wooden signposts nailed along the road: finished posts carry a green check, the post you stand at is lit parchment (or a red ring and cross on error), and the posts ahead keep their numbers. Stretches a finished step owns are paved solid green; the road ahead keeps its pixel dashes.',
    toc: ['Donation Flow', 'Error & Retry', 'Vertical & Clickable', 'API'],
    demos: [
      ['Donation Flow', 'The community center donation flow: collect, donate, repair, celebrate. Wherever current points, every stretch before it is paved green with checks carved into the nodes, and the posts ahead wait on grey dashes; aria-current="step" tells a screen reader which post you stand before. One trail here has reached Repair, the other still stands at Collect.'],
      ['Error & Retry', 'status="error" dyes the current step of the whole flow into the error mood: the node swaps to a red ring and cross and the title turns red — the repair stage ran out of iron bars, so the room stays broken. Click Retry to switch back to process and the cross leaves the stage; click Break it again to re-stage the failure. items[].status can also pin any single post to error without moving current.'],
      ['Vertical & Clickable', 'direction="vertical" stacks the signposts into a mountain trail. Passing onChange makes every post clickable — a click rewinds the plan to that step, and a click on the current post stays silent; the page state owns current here, so the index in the data panel hops along as you click.'],
    ],
    flowLabel: 'Community center donations',
    collect: 'Collect',
    donate: 'Donate',
    repair: 'Repair',
    celebrate: 'Celebrate',
    collectDesc: 'Gather the seasonal forage in town',
    donateDesc: 'Fill the golden bundle',
    repairDesc: 'The junimos fix the broken room',
    celebrateDesc: 'The hall lights up, the gate opens',
    repairStatusLabel: 'Bundle repair',
    statusValue: 'Flow status',
    retry: 'Retry the repair',
    breakIt: 'Break it again',
    planLabel: 'Repair checklist',
    planValue: 'Standing at',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  flowLabel: string
  collect: string
  donate: string
  repair: string
  celebrate: string
  collectDesc: string
  donateDesc: string
  repairDesc: string
  celebrateDesc: string
  repairStatusLabel: string
  statusValue: string
  retry: string
  breakIt: string
  planLabel: string
  planValue: string
}>

const BUNDLE_ITEMS = {
  zh: [
    { title: '收集', description: '在镇上采齐应季的采集品' },
    { title: '捐献', description: '把物品放进金色献祭包' },
    { title: '修复', description: '祝尼魔修好破损的房间' },
    { title: '庆祝', description: '礼堂亮起，大门重新打开' },
  ],
  en: [
    { title: 'Collect', description: 'Gather the seasonal forage in town' },
    { title: 'Donate', description: 'Fill the golden bundle' },
    { title: 'Repair', description: 'The junimos fix the broken room' },
    { title: 'Celebrate', description: 'The hall lights up, the gate opens' },
  ],
}

const apiData = {
  zh: [
    { property: 'items', description: '路标清单：title 必填，description 可选，status 可把单块牌子钉成 finish / process / wait / error', type: 'StarStepItem[]', default: '-' },
    { property: 'current', description: '受控的当前步骤下标：之前为 finish、之后为 wait，超出范围会钳回最后一块牌子', type: 'number', default: '-' },
    { property: 'defaultCurrent', description: '非受控模式的起始步骤', type: 'number', default: '0' },
    { property: 'onChange', description: '传入后每块牌子可点击跳转；点在当前步骤不触发', type: '(current: number) => void', default: '-' },
    { property: 'direction', description: '布局方向：horizontal 一排横牌，vertical 竖排成登山道', type: "'horizontal' | 'vertical'", default: "'horizontal'" },
    { property: 'status', description: '当前步骤的整体语义：process 正常高亮，error 整块转红（红圈红 × 与红标题）', type: "'process' | 'error'", default: "'process'" },
    { property: 'aria-label', description: '整列路标的无障碍名称，随 role="list" 播报', type: 'string', default: '-' },
  ],
  en: [
    { property: 'items', description: 'The signposts: title required, description optional, status pins one post to finish / process / wait / error.', type: 'StarStepItem[]', default: '-' },
    { property: 'current', description: 'Controlled index of the current step; before it is finish, after it wait, and out-of-range values clamp onto the last post.', type: 'number', default: '-' },
    { property: 'defaultCurrent', description: 'Starting index for the uncontrolled mode.', type: 'number', default: '0' },
    { property: 'onChange', description: 'Passing it makes the posts clickable; a click on the current step stays silent.', type: '(current: number) => void', default: '-' },
    { property: 'direction', description: 'Layout: horizontal rows of signposts, vertical stacks the trail.', type: "'horizontal' | 'vertical'", default: "'horizontal'" },
    { property: 'status', description: 'The mood of the current step: process lights it green, error turns the whole node red.', type: "'process' | 'error'", default: "'process'" },
    { property: 'aria-label', description: 'Accessible name announced with the list role.', type: 'string', default: '-' },
  ],
}

const flowCode = `import { StarSteps } from 'stardew-valley-ui'

export function CommunityCenter() {
  const items = [
    { title: 'Collect', description: 'Gather the seasonal forage.' },
    { title: 'Donate', description: 'Fill the golden bundle.' },
    { title: 'Repair', description: 'The junimos fix the room.' },
    { title: 'Celebrate', description: 'The hall lights up.' },
  ]

  // Display only: before 2 is finished, 2 is current, after 2 waits.
  return <StarSteps items={items} defaultCurrent={2} aria-label="Community center" />
}`

const errorCode = `import { useState } from 'react'
import { StarNineSliceButton, StarSteps } from 'stardew-valley-ui'

export function BundleRepair() {
  // The repair stage ran out of iron bars; the current step reads red.
  const [status, setStatus] = useState<'process' | 'error'>('error')

  return (
    <>
      <StarSteps
        current={2}
        status={status}
        aria-label="Bundle repair"
        items={[
          { title: 'Collect' },
          { title: 'Donate' },
          { title: 'Repair', description: 'Wood 10/10. Iron bar 2/5.' },
          { title: 'Celebrate' },
        ]}
      />
      <StarNineSliceButton size="small" onClick={() => setStatus('process')}>
        Retry the repair
      </StarNineSliceButton>
    </>
  )
}`

const verticalCode = `import { useState } from 'react'
import { StarSteps } from 'stardew-valley-ui'

export function VaultPlan() {
  // One state owns the plan; clicking a signpost jumps it there.
  const [current, setCurrent] = useState(1)

  return (
    <StarSteps
      direction="vertical"
      current={current}
      onChange={setCurrent}
      aria-label="Vault plan"
      items={[
        { title: 'Collect', description: 'Gather the forage.' },
        { title: 'Donate', description: 'Fill the bundle.' },
        { title: 'Repair', description: 'Fix the vault room.' },
        { title: 'Celebrate', description: 'Light the stove.' },
      ]}
    />
  )
}`

function StarStepsDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The repair slot is controlled so the failure can be staged and cleared
  // on demand; the plan slot owns its current so posts are clickable.
  const [repairStatus, setRepairStatus] = useState<'process' | 'error'>('error')
  const [plan, setPlan] = useState(1)
  const toc = t.toc.map((title, index) => ({ id: ['flow', 'error', 'vertical', 'api'][index], title, level: 1 }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo
        id="flow"
        title={t.demos[0][0]}
        description={t.demos[0][1]}
        code={flowCode}
      >
        <div style={{ display: 'grid', gap: 20, width: '100%' }}>
          <StarSteps items={BUNDLE_ITEMS[lang]} defaultCurrent={2} aria-label={t.flowLabel} />
          <StarSteps items={BUNDLE_ITEMS[lang]} defaultCurrent={0} aria-label={t.flowLabel} />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="error"
        title={t.demos[1][0]}
        description={t.demos[1][1]}
        code={errorCode}
        data={[{ label: t.statusValue, value: repairStatus }]}
      >
        <div style={{ display: 'grid', gap: 14, width: '100%' }}>
          <StarSteps
            items={BUNDLE_ITEMS[lang]}
            current={2}
            status={repairStatus}
            aria-label={t.repairStatusLabel}
          />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <StarNineSliceButton
              type="button"
              size="small"
              onClick={() => setRepairStatus(repairStatus === 'error' ? 'process' : 'error')}
            >
              {repairStatus === 'error' ? t.retry : t.breakIt}
            </StarNineSliceButton>
          </div>
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="vertical"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={verticalCode}
        data={[{ label: 'current', value: String(plan) }]}
      >
        <div style={{ display: 'grid', gap: 12, width: 'min(100%, 360px)' }}>
          <StarSteps
            direction="vertical"
            items={BUNDLE_ITEMS[lang]}
            current={plan}
            onChange={setPlan}
            aria-label={t.planLabel}
          />
          <output style={{ fontFamily: 'var(--font-pixel)', fontSize: 13 }}>
            {t.planValue} {plan} / 3
          </output>
        </div>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarStepsDemoPage
