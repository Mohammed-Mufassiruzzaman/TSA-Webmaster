import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import { EChart, type EChartsCoreOption } from '@/components/charts/EChart'
import { chartColors } from '@/components/charts/theme'
import { completeActivity } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { GOAL, understood } from './b/biasModel'
import './b/range.css'

export interface BiasLabProps {
  lessonKey: string
  title: string
  hint: string
}

interface RangeFieldProps {
  id: string
  label: string
  output: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  leftEnd: string
  rightEnd: string
  dataAttr: 'data-bias-mix' | 'data-bias-total'
}

// A slider with an accent-filled track. The thumb grows while the pointer is down.
function RangeField({ id, label, output, min, max, step, value, onChange, leftEnd, rightEnd, dataAttr }: RangeFieldProps) {
  const [dragging, setDragging] = useState(false)
  const fill = ((value - min) / (max - min)) * 100
  const inputProps = { [dataAttr]: '' }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] text-fg-2">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-[16px] font-semibold tabular-nums text-fg">
          {output}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="u-range"
        min={min}
        max={max}
        step={step}
        value={value}
        data-dragging={dragging ? 'true' : undefined}
        style={{ ['--fill']: `${fill}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onLostPointerCapture={() => setDragging(false)}
        {...inputProps}
      />
      <div className="flex justify-between font-mono text-[12px] tracking-[0.06em] text-fg-3">
        <span>{leftEnd}</span>
        <span>{rightEnd}</span>
      </div>
    </div>
  )
}

// Two groups of speakers, one assistant. Balance and volume decide who it understands.
export function BiasLab({ lessonKey, title, hint }: BiasLabProps) {
  const uid = useId()
  const progress = useProgress()
  const [mix, setMix] = useState(90)
  const [total, setTotal] = useState(1000)

  const share = mix / 100
  const a = understood(total * share)
  const b = understood(total * (1 - share))
  const gap = Math.abs(a - b)
  const bothGoal = a >= GOAL && b >= GOAL
  const done = Boolean(progress.activities[lessonKey])

  useEffect(() => {
    if (bothGoal) completeActivity(lessonKey, 'Closed the gap in the bias lab')
  }, [bothGoal, lessonKey])

  const option = useMemo<EChartsCoreOption>(() => {
    const barColor = (v: number) => (v >= GOAL ? chartColors.accent : 'rgba(245, 246, 248, 0.3)')
    return {
      grid: { left: 8, right: 48, top: 14, bottom: 30, containLabel: true },
      xAxis: {
        type: 'value',
        min: 0,
        max: 100,
        interval: 25,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { formatter: '{value}%', color: chartColors.fg3, fontSize: 12 },
        splitLine: { lineStyle: { color: chartColors.line } },
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: ['Group A voices', 'Group B voices'],
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { color: chartColors.fg, fontSize: 14, margin: 12 },
      },
      tooltip: { trigger: 'item', formatter: '{b}: {c}% understood' },
      series: [
        {
          type: 'bar',
          barWidth: 22,
          data: [Math.round(a), Math.round(b)].map((v) => ({
            value: v,
            itemStyle: { color: barColor(v), borderRadius: [0, 8, 8, 0] },
          })),
          label: { show: true, position: 'right', formatter: '{c}%', color: chartColors.fg2, fontSize: 13 },
          markLine: {
            symbol: 'none',
            silent: true,
            lineStyle: { type: 'dashed', color: chartColors.fg2, width: 1 },
            data: [
              {
                xAxis: GOAL,
                label: { formatter: 'Goal', position: 'insideEndTop', rotate: 0, color: chartColors.fg2, fontSize: 12 },
              },
            ],
          },
        },
      ],
    }
  }, [a, b])

  const average = `Average across both groups: ${Math.round((a + b) / 2)}%. Gap between groups: ${Math.round(gap)} points.`

  let status: string
  if (bothGoal) {
    status = 'Both groups are past 90%. It took a balanced mix and enough recordings from everyone.'
  } else if (gap > 15) {
    status = 'One average hides a big gap. The assistant works well for one group and poorly for the other.'
  } else {
    status = 'The gap is small, but neither group is well served yet. Balance alone is not enough.'
  }

  return (
    <ActivityPanel id={`activity-bias-lab-${lessonKey}`} title={title} hint={hint} done={done} data-activity="bias-lab">
      <div className="flex flex-col gap-7">
        <RangeField
          id={`${uid}-mix`}
          dataAttr="data-bias-mix"
          label="Share of recordings from Group A"
          output={`${Math.round(share * 100)}%`}
          min={5}
          max={95}
          step={5}
          value={mix}
          onChange={setMix}
          leftEnd="Mostly Group B"
          rightEnd="Mostly Group A"
        />
        <RangeField
          id={`${uid}-total`}
          dataAttr="data-bias-total"
          label="Total recordings collected"
          output={total.toLocaleString('en-US')}
          min={400}
          max={2400}
          step={100}
          value={total}
          onChange={setTotal}
          leftEnd="400"
          rightEnd="2,400"
        />
      </div>

      <div className="mt-8 h-[180px]">
        <EChart
          option={option}
          height="100%"
          ariaLabel={`Bar chart of how well the assistant understands each group. Group A ${Math.round(a)} percent, Group B ${Math.round(b)} percent. The goal is 90 percent.`}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1 rounded-[12px] border border-line bg-surface-2/60 p-4">
          <span className="text-[14px] text-fg-2">Group A understood</span>
          <output data-bias-a className="font-mono text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-fg">
            {`${Math.round(a)}%`}
          </output>
        </div>
        <div className="flex flex-col gap-1 rounded-[12px] border border-line bg-surface-2/60 p-4">
          <span className="text-[14px] text-fg-2">Group B understood</span>
          <output data-bias-b className="font-mono text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-fg">
            {`${Math.round(b)}%`}
          </output>
        </div>
      </div>

      <p className="mt-5 text-[15px] text-fg-2">The dashed line marks 90% understood. Get both groups past it.</p>
      <p className="mt-2 text-[15px] text-fg-2">{average}</p>
      <p role="status" className={`mt-4 min-h-[1.5em] text-[15px] leading-relaxed ${bothGoal ? 'text-good' : 'text-fg-2'}`}>
        {status}
      </p>
    </ActivityPanel>
  )
}

export default BiasLab
