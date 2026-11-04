import { useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarInputNumber, StarSlider } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

const copy = {
  zh: {
    title: '数字输入 InputNumber',
    desc: '皮埃尔杂货店的进货单：一张羊皮纸字段，两侧是像素加减钮——点一下走一步，按住不放就连续进货；直接键入的数字会被钳回 min/max 边界，precision 负责把小数账目抹平。',
    toc: ['进货数量', '边界与精度', '受控与联动', '只读与禁用', 'API'],
    demos: [
      ['进货数量', '默认的进货单字段：defaultValue 给出初始件数，两侧的像素钮点一下 ±1；按住钮不放，超过 400ms 后开始每 120ms 连续步进，松手即停——大批补货时不用点到手酸，且按住后松开的那次点击不会多加一件。'],
      ['边界与精度', 'min/max 是店规：想进 -3 个防风草或 999 个南瓜都会被当场钳回边界，直接键入也一样——键入时先按原样显示，失焦后字段重新排版归位。precision 则管账面：precision={1} 恒定一位小数，0.5 的步进也算不出 0.30000000000000004 这种脏账。'],
      ['受控与联动', '传 value 即受控：这里把数字字段和 StarSlider 绑在同一份进货数上——键入、点加减钮、拖滑块三个入口改的都是同一个数，onChange 只在数值真正变化时上报一次，拖到头再拖也不会空报。'],
      ['只读与禁用', 'readOnly 保留墨色但拒绝修改：数字仍可选中查看，加减钮一并失效；disabled 则整块字段降饱和，表示皮埃尔正在盘库，谁都别动账本。'],
    ],
    quantityPlaceholder: '进货数量',
    parsnipPlaceholder: '防风草',
    mixPlaceholder: '配比',
    orderPrefix: '本次进货：',
  },
  en: {
    title: 'InputNumber',
    desc: "Pierre's stock-order form: a parchment field flanked by pixel steppers — one click is one item, holding the button restocks in bulk; typed numbers get clamped back into min/max, and precision keeps the decimal ledger tidy.",
    toc: ['Stock Count', 'Bounds & Precision', 'Controlled', 'Read-only & Disabled', 'API'],
    demos: [
      ['Stock Count', "The default order field: defaultValue seeds the count, the pixel buttons step ±1 per click; holding one past 400ms repeats every 120ms until release — bulk restocking without hammering the button. The release click after a hold adds nothing extra."],
      ['Bounds & Precision', 'min/max are shop rules: ordering -3 parsnips or 999 pumpkins clamps on the spot, typed input included — the ink shows what you typed, and the blur re-typesets the field. precision keeps the ledger: precision={1} always shows one decimal, so a 0.5 step can never leave 0.30000000000000004-shaped dust.'],
      ['Controlled', 'Pass value to control it: the field and a StarSlider share one stock count here — typing, clicking the steppers, and dragging the slider all edit the same number, and onChange reports it once per real change.'],
      ['Read-only & Disabled', 'readOnly keeps the ink but refuses edits: the number stays selectable, the steppers switch themselves off; disabled drains the whole field — Pierre is counting stock, and nobody touches the ledger.'],
    ],
    quantityPlaceholder: 'Quantity',
    parsnipPlaceholder: 'Parsnips',
    mixPlaceholder: 'Mix ratio',
    orderPrefix: 'Ordering: ',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  quantityPlaceholder: string
  parsnipPlaceholder: string
  mixPlaceholder: string
  orderPrefix: string
}>

const apiData = {
  zh: [
    { property: 'value', description: '受控当前值；不传则由组件自持状态，超出范围自动钳回', type: 'number', default: '-' },
    { property: 'defaultValue', description: '非受控模式的初始值', type: 'number', default: '-' },
    { property: 'min', description: '下限；步进与手输都会钳到这里', type: 'number', default: '-Infinity' },
    { property: 'max', description: '上限；步进与手输都会钳到这里', type: 'number', default: 'Infinity' },
    { property: 'step', description: '每次点按加减钮的步长（手输只钳边界，不吸附步长）', type: 'number', default: '1' },
    { property: 'precision', description: '保留的小数位；提交时四舍五入并在失焦后重新排版', type: 'number', default: '-' },
    { property: 'disabled', description: '禁用字段与两侧加减钮，外观降饱和', type: 'boolean', default: 'false' },
    { property: 'readOnly', description: '只读：数值可选中查看，但拒绝一切修改', type: 'boolean', default: 'false' },
    { property: 'onChange', description: '值真正变化时触发；键入时随每次有效击键上报钳制后的值', type: '(value: number) => void', default: '-' },
    { property: 'placeholder', description: '字段为空时的占位文案', type: 'string', default: '-' },
    { property: 'decrementLabel', description: '减号钮的无障碍名称', type: 'string', default: "'Decrease'" },
    { property: 'incrementLabel', description: '加号钮的无障碍名称', type: 'string', default: "'Increase'" },
  ],
  en: [
    { property: 'value', description: 'Controlled value; omit to let the field own it. Out-of-range input clamps.', type: 'number', default: '-' },
    { property: 'defaultValue', description: 'Starting value for the uncontrolled mode.', type: 'number', default: '-' },
    { property: 'min', description: 'Lower bound; steppers and typed input both clamp here.', type: 'number', default: '-Infinity' },
    { property: 'max', description: 'Upper bound; steppers and typed input both clamp here.', type: 'number', default: 'Infinity' },
    { property: 'step', description: 'Distance per stepper press (typed input clamps only, it never re-grids).', type: 'number', default: '1' },
    { property: 'precision', description: 'Decimal places kept; commits round to it and blur re-typesets.', type: 'number', default: '-' },
    { property: 'disabled', description: 'Stops the field and both steppers, and mutes the colours.', type: 'boolean', default: 'false' },
    { property: 'readOnly', description: 'View-only: the number stays selectable but every edit is refused.', type: 'boolean', default: 'false' },
    { property: 'onChange', description: 'Fires per real change; typing reports the clamped value on every valid keystroke.', type: '(value: number) => void', default: '-' },
    { property: 'placeholder', description: 'Placeholder shown while the field reads empty.', type: 'string', default: '-' },
    { property: 'decrementLabel', description: 'Accessible name of the built-in decrement button.', type: 'string', default: "'Decrease'" },
    { property: 'incrementLabel', description: 'Accessible name of the built-in increment button.', type: 'string', default: "'Increase'" },
  ],
}

const basicCode = `import { StarInputNumber } from 'stardew-valley-ui'

export function StockCounter() {
  return <StarInputNumber defaultValue={12} placeholder="Quantity" />
}`

const clampCode = `import { StarInputNumber } from 'stardew-valley-ui'

export function ShopRules() {
  // min/max clamp typed input too; precision keeps the ledger tidy.
  return (
    <>
      <StarInputNumber min={0} max={99} defaultValue={15} placeholder="Parsnips" />
      <StarInputNumber min={0} max={10} step={0.5} precision={1} defaultValue={2.5} placeholder="Mix ratio" />
    </>
  )
}`

const controlledCode = `import { useState } from 'react'
import { StarInputNumber, StarSlider } from 'stardew-valley-ui'

export function BoundQuantity() {
  const [quantity, setQuantity] = useState(10)

  return (
    <>
      <StarInputNumber min={0} max={100} value={quantity} onChange={setQuantity} />
      <StarSlider min={0} max={100} value={quantity} onChange={setQuantity} label="Quantity" />
    </>
  )
}`

const lockedCode = `import { StarInputNumber } from 'stardew-valley-ui'

export function SealedLedger() {
  return (
    <>
      {/* Read-only: the ink stays, the field refuses edits */}
      <StarInputNumber value={48} readOnly />
      {/* Disabled: Pierre is counting the stock */}
      <StarInputNumber value={12} disabled />
    </>
  )
}`

function StarInputNumberDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The controlled slot keeps one stock count that every entry point edits.
  const [quantity, setQuantity] = useState(10)
  const toc = t.toc.map((title, index) => ({ id: ['basic', 'bounds', 'controlled', 'locked', 'api'][index], title, level: 1 }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo id="basic" title={t.demos[0][0]} description={t.demos[0][1]} code={basicCode}>
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16, justifyItems: 'center' }}>
          <StarInputNumber defaultValue={12} placeholder={t.quantityPlaceholder} />
        </div>
      </StarComponentDemo>
      <StarComponentDemo id="bounds" title={t.demos[1][0]} description={t.demos[1][1]} code={clampCode}>
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16, justifyItems: 'center' }}>
          <StarInputNumber min={0} max={99} defaultValue={15} placeholder={t.parsnipPlaceholder} />
          <StarInputNumber min={0} max={10} step={0.5} precision={1} defaultValue={2.5} placeholder={t.mixPlaceholder} />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="controlled"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={controlledCode}
        data={[{ label: 'value', value: `${quantity} / 100` }]}
      >
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16, justifyItems: 'center' }}>
          <StarInputNumber min={0} max={100} value={quantity} onChange={setQuantity} placeholder={t.quantityPlaceholder} />
          <StarSlider min={0} max={100} value={quantity} onChange={setQuantity} label={t.quantityPlaceholder} />
          <output style={{ fontFamily: 'var(--font-pixel)', fontSize: 13 }}>
            {t.orderPrefix}
            {quantity} / 100
          </output>
        </div>
      </StarComponentDemo>
      <StarComponentDemo id="locked" title={t.demos[3][0]} description={t.demos[3][1]} code={lockedCode}>
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16, justifyItems: 'center' }}>
          <StarInputNumber value={48} readOnly />
          <StarInputNumber value={12} disabled />
        </div>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarInputNumberDemoPage
