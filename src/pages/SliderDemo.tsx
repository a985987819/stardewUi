import { useState } from 'react'
import StarApiTable from '../components/layout/ApiTable'
import StarComponentDemo from '../components/layout/ComponentDemo'
import StarComponentPage from '../components/layout/ComponentPage'
import { StarProgress, StarSlider } from '../components/ui'
import { useI18n, type Lang } from '../i18n'

const copy = {
  zh: {
    title: '滑块 Slider',
    desc: '木质轨道上的像素滑块：方形拇指块停在哪里，绿色水流就灌到哪里。点击轨道直接跳值，方向键逐格微调，Home/End 直达两端——农场里给作物浇水的水量阀门，就是这个手感。',
    toc: ['水量阀门', '范围与步长', '受控与联动', '禁用', 'API'],
    demos: [
      ['水量阀门', '轨道是一根木质水槽：拖动拇指块、点击轨道任意位置跳值、按 ←→↑↓ 每次一格、Home/End 直达空阀与满阀。showValue 会在轨道右侧挂一块羊皮纸数值牌，随时报出当前格数；label 只喂给屏幕阅读器，不在画面上渲染。'],
      ['范围与步长', 'min/max/step 把轨道切成任意刻度：这两条以 5 为步长、从 0 到 120，用来选矿洞电梯的楼层——数值永远吸附在刻度线上，指针落点也会就近取整，不会出现「停在半层」的脏读数。'],
      ['受控与联动', '传 value 即受控：滑块只负责报数，土地墒情由页面状态统一保管。这里把它和 StarProgress 接在同一条水管上——阀门开多大，墒情条就涨多高；onChange 每次只在数值真正变化时触发一次，点在原位不会多报。'],
      ['禁用', '冬季封井，阀门拧不动：disabled 后指针与键盘都不再响应，整条轨道连同数值牌一起降饱和，aria-disabled 同步播报，数值牌保留最后读数供人查看。'],
    ],
    valveLabel: '浇水阀门',
    floorLabel: '电梯楼层',
    deepLabel: '深层矿层',
    frozenLabel: '冬季封井',
    moisturePrefix: '当前墒情：',
  },
  en: {
    title: 'Slider',
    desc: 'A pixel slider on a wooden rail: wherever the square thumb parks, the green water flows to. Click the track to jump, arrow keys to nudge, Home/End to hit the rails — the same feel as the water valve by your crops.',
    toc: ['Water Valve', 'Range & Step', 'Controlled', 'Disabled', 'API'],
    demos: [
      ['Water Valve', 'The rail is a wooden trough: drag the thumb, click anywhere to jump, arrows step one notch, Home/End hit the empty and full ends. showValue hangs a parchment value plate beside the rail that always reads the current notch; label feeds screen readers only and never renders.'],
      ['Range & Step', 'min/max/step cut the rail into any scale: these two run 0 → 120 in steps of 5 for the mine elevator floors — values always snap onto the scale and pointer drops round to the nearest notch, so a value can never rest "half a floor" off.'],
      ['Controlled', 'Pass value to control it: the slider only reports, and the page state owns the soil moisture. Here it shares one pipe with StarProgress — the wider the valve, the higher the bar; onChange fires once per real change, and a click on the current spot reports nothing.'],
      ['Disabled', 'The well is sealed for winter: neither pointer nor keyboard answers, the whole rail and its value plate drain of colour, aria-disabled announces it, and the plate keeps the last reading for inspection.'],
    ],
    valveLabel: 'Water valve',
    floorLabel: 'Elevator floor',
    deepLabel: 'Deep levels',
    frozenLabel: 'Sealed for winter',
    moisturePrefix: 'Soil moisture: ',
  },
} satisfies Record<Lang, {
  title: string
  desc: string
  toc: string[]
  demos: string[][]
  valveLabel: string
  floorLabel: string
  deepLabel: string
  frozenLabel: string
  moisturePrefix: string
}>

const apiData = {
  zh: [
    { property: 'value', description: '受控当前值；不传则由组件自持状态，超出范围自动钳回', type: 'number', default: '-' },
    { property: 'defaultValue', description: '非受控模式的初始值', type: 'number', default: '-' },
    { property: 'min', description: '轨道下限，Home 直达', type: 'number', default: '0' },
    { property: 'max', description: '轨道上限，End 直达', type: 'number', default: '100' },
    { property: 'step', description: '每次步进的刻度；指针落点与键盘结果都会吸附到它', type: 'number', default: '1' },
    { property: 'disabled', description: '禁用滑块：不响应指针与键盘，外观降饱和', type: 'boolean', default: 'false' },
    { property: 'label', description: '滑块的无障碍名称（屏幕阅读器播报，不渲染可见文字）', type: 'string', default: '-' },
    { property: 'onChange', description: '值真正变化时触发一次；点在原位或已在边界时不触发', type: '(value: number) => void', default: '-' },
    { property: 'showValue', description: '在轨道旁显示像素数值牌', type: 'boolean', default: 'false' },
  ],
  en: [
    { property: 'value', description: 'Controlled value; omit to let the slider own it. Out-of-range input clamps.', type: 'number', default: '-' },
    { property: 'defaultValue', description: 'Starting value for the uncontrolled mode.', type: 'number', default: '-' },
    { property: 'min', description: 'Rail minimum; Home jumps here.', type: 'number', default: '0' },
    { property: 'max', description: 'Rail maximum; End jumps here.', type: 'number', default: '100' },
    { property: 'step', description: 'Distance per step; pointer drops and keyboard results both snap to it.', type: 'number', default: '1' },
    { property: 'disabled', description: 'Stops pointer and keyboard input and mutes the colours.', type: 'boolean', default: 'false' },
    { property: 'label', description: 'Accessible name announced by screen readers; never rendered.', type: 'string', default: '-' },
    { property: 'onChange', description: 'Fires once per real change; a click in place or at a rail end stays silent.', type: '(value: number) => void', default: '-' },
    { property: 'showValue', description: 'Shows the pixel value plate beside the rail.', type: 'boolean', default: 'false' },
  ],
}

const basicCode = `import { StarSlider } from 'stardew-valley-ui'

export function WaterValve() {
  return <StarSlider defaultValue={40} label="Water valve" showValue />
}`

const stepsCode = `import { StarSlider } from 'stardew-valley-ui'

export function MineElevator() {
  // Floors run 0 -> 120 in increments of 5; values always land on the scale.
  return (
    <>
      <StarSlider min={0} max={120} step={5} defaultValue={55} label="Elevator floor" showValue />
      <StarSlider min={0} max={120} step={5} defaultValue={110} label="Deep levels" showValue />
    </>
  )
}`

const controlledCode = `import { useState } from 'react'
import { StarProgress, StarSlider } from 'stardew-valley-ui'

export function SoilMoisture() {
  // One state owns the truth; the slider only reports real changes.
  const [moisture, setMoisture] = useState(30)

  return (
    <>
      <StarSlider value={moisture} onChange={setMoisture} label="Water valve" showValue />
      <StarProgress value={moisture} showLabel />
    </>
  )
}`

const disabledCode = `import { StarSlider } from 'stardew-valley-ui'

export function FrozenValve() {
  // Sealed for winter: no pointer, no keyboard, no change, no onChange.
  return <StarSlider defaultValue={0} disabled label="Frozen valve" showValue />
}`

function StarSliderDemoPage() {
  const { lang } = useI18n()
  const t = copy[lang]
  // The controlled slot keeps the soil moisture so the slider and the
  // progress bar can be watched draining and filling together.
  const [moisture, setMoisture] = useState(30)
  const toc = t.toc.map((title, index) => ({ id: ['basic', 'steps', 'controlled', 'disabled', 'api'][index], title, level: 1 }))

  return (
    <StarComponentPage title={t.title} description={t.desc} toc={toc}>
      <StarComponentDemo id="basic" title={t.demos[0][0]} description={t.demos[0][1]} code={basicCode}>
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16 }}>
          <StarSlider defaultValue={40} label={t.valveLabel} showValue />
          <StarSlider defaultValue={70} label={t.valveLabel} showValue />
        </div>
      </StarComponentDemo>
      <StarComponentDemo id="steps" title={t.demos[1][0]} description={t.demos[1][1]} code={stepsCode}>
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16 }}>
          <StarSlider min={0} max={120} step={5} defaultValue={55} label={t.floorLabel} showValue />
          <StarSlider min={0} max={120} step={5} defaultValue={110} label={t.deepLabel} showValue />
        </div>
      </StarComponentDemo>
      <StarComponentDemo
        id="controlled"
        title={t.demos[2][0]}
        description={t.demos[2][1]}
        code={controlledCode}
        data={[{ label: 'value', value: `${moisture} / 100` }]}
      >
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16 }}>
          <StarSlider value={moisture} onChange={setMoisture} label={t.valveLabel} showValue />
          <StarProgress value={moisture} showLabel />
          <output style={{ fontFamily: 'var(--font-pixel)', fontSize: 13 }}>
            {t.moisturePrefix}
            {moisture} / 100
          </output>
        </div>
      </StarComponentDemo>
      <StarComponentDemo id="disabled" title={t.demos[3][0]} description={t.demos[3][1]} code={disabledCode}>
        <div style={{ display: 'grid', width: 'min(100%, 460px)', gap: 16 }}>
          <StarSlider defaultValue={0} disabled label={t.frozenLabel} showValue />
          <StarSlider defaultValue={100} disabled label={t.frozenLabel} showValue />
        </div>
      </StarComponentDemo>
      <div id="api" className="component-page-api">
        <StarApiTable data={apiData[lang]} />
      </div>
    </StarComponentPage>
  )
}

export default StarSliderDemoPage
