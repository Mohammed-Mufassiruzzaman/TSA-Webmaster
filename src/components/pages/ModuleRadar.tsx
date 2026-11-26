import { useMemo } from 'react'
import { Link } from 'react-router'
import { EChart, type EChartsCoreOption } from '@/components/charts/EChart'
import { chartColors } from '@/components/charts/theme'
import { MODULES, STEPS, type Module } from '@/lib/course'
import { isDone, moduleProgress, type ProgressState } from '@/lib/store'
import { cn } from '@/lib/utils'
import { HUE_BAR, HUE_TEXT, STATUS_LABEL, stepState } from './shared'

const mono = '"Geist Mono Variable", ui-monospace, monospace'

// Radar of steps done per module (0 to 4 each), with the full ring drawn dashed behind it.
function radarOption(values: number[]): EChartsCoreOption {
  const axes = MODULES.map((m) => ({ name: m.title, max: 4 }))
  return {
    tooltip: { trigger: 'item' },
    radar: {
      indicator: axes,
      shape: 'polygon',
      radius: '58%',
      splitNumber: 4,
      axisName: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 },
      axisLine: { lineStyle: { color: chartColors.line2 } },
      splitLine: { lineStyle: { color: chartColors.line } },
      splitArea: { areaStyle: { color: ['rgba(255,255,255,0.012)', 'rgba(255,255,255,0.03)'] } },
    },
    series: [
      {
        type: 'radar',
        name: 'Full course',
        symbol: 'none',
        lineStyle: { color: chartColors.line2, type: 'dashed', width: 1 },
        data: [{ value: [4, 4, 4], name: 'Full course', areaStyle: { color: 'transparent' } }],
      },
      {
        type: 'radar',
        name: 'Steps done',
        symbol: 'circle',
        symbolSize: 7,
        data: [
          {
            value: values,
            name: 'Steps done',
            lineStyle: { color: chartColors.accent, width: 2 },
            itemStyle: { color: chartColors.accent2, borderColor: chartColors.accent, borderWidth: 2 },
            areaStyle: { color: 'rgba(107, 140, 255, 0.3)' },
          },
        ],
      },
    ],
  }
}

function ModuleRow({ module, state }: { module: Module; state: ProgressState }) {
  const p = moduleProgress(module.id, state)
  const steps = STEPS.filter((s) => s.module.id === module.id)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-medium text-fg">{module.title}</p>
        <p className={cn('font-mono text-[13px] tabular-nums', HUE_TEXT[module.hue])}>
          {p.done} of {p.total}
        </p>
      </div>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {steps.map((step, index) => {
          const status = stepState(step.key, state)
          const label = step.kind === 'checkpoint' ? `${module.title} checkpoint` : step.title
          return (
            <Link
              key={step.key}
              to={step.url}
              title={`${label}: ${STATUS_LABEL[status]}`}
              className="group relative flex flex-col gap-1.5 rounded-md p-0.5 transition-transform duration-200 ease-out hover-fine:-translate-y-0.5 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
            >
              <span
                className={cn(
                  'block h-2 w-full rounded-full transition-colors duration-500',
                  isDone(step.key, state) ? HUE_BAR[module.hue] : status === 'started' ? 'bg-line-2' : 'bg-surface-2',
                )}
              />
              <span className="font-mono text-[11px] text-fg-3">
                {step.kind === 'checkpoint' ? 'Check' : index + 1}
                <span className="sr-only">
                  {`: ${label}, ${STATUS_LABEL[status]}`}
                </span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default function ModuleRadar({ state }: { state: ProgressState }) {
  const values = MODULES.map((m) => moduleProgress(m.id, state).done)
  const key = values.join(',')
  const option = useMemo(() => radarOption(values), [key])

  return (
    <section
      aria-labelledby="modules-title"
      className="rounded-[16px] border border-line bg-surface/80 p-6 md:p-8 lg:col-span-7"
    >
      <h2 id="modules-title" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
        Module completion
      </h2>
      <div className="mt-4 grid items-center gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <EChart option={option} height={280} ariaLabel={`Radar chart: steps done per module, ${values.join(', ')} of 4`} />
        <div className="grid gap-5">
          {MODULES.map((m) => (
            <ModuleRow key={m.id} module={m} state={state} />
          ))}
        </div>
      </div>
    </section>
  )
}
