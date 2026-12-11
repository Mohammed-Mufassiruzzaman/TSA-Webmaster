import { useMemo } from 'react'
import { EChart, type EChartsCoreOption } from '@/components/charts/EChart'
import { chartColors } from '@/components/charts/theme'
import type { ProgressState } from '@/lib/store'

// Cumulative XP over the recent log, oldest to newest. The line ends on the total XP.
function xpOption(points: [number, number][]): EChartsCoreOption {
  const last = points[points.length - 1]
  return {
    grid: { left: 8, right: 16, top: 28, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: {
        color: chartColors.fg3,
        fontFamily: '"Geist Mono Variable", ui-monospace, monospace',
        fontSize: 12,
        formatter: (value: number) =>
          new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: chartColors.line } },
    },
    series: [
      {
        type: 'line',
        name: 'Total XP',
        data: points,
        smooth: 0.3,
        showSymbol: false,
        lineStyle: { color: chartColors.accent, width: 2.5 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(31, 69, 224, 0.22)' },
              { offset: 1, color: 'rgba(31, 69, 224, 0)' },
            ],
          },
        },
        markPoint: {
          symbol: 'circle',
          symbolSize: 12,
          data: [
            {
              coord: last,
              itemStyle: { color: chartColors.accent, borderColor: chartColors.surface, borderWidth: 3 },
            },
          ],
          label: { show: false },
        },
      },
    ],
  }
}

// Ghost line for a fresh visitor: a dashed curve drawn in code.
function EmptyLine() {
  return (
    <svg viewBox="0 0 400 120" aria-hidden="true" focusable="false" className="h-28 w-full" fill="none">
      <path
        d="M0 104 C 60 100, 90 96, 130 88 S 210 70, 250 58 S 330 30, 400 14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeDasharray="4 8"
        strokeLinecap="round"
        className="text-line-2"
      />
      <circle cx="400" cy="14" r="4" className="fill-accent-2/40" />
    </svg>
  )
}

export default function XpChart({ state }: { state: ProgressState }) {
  // The log is newest first and capped, so the baseline is whatever XP the log does not show.
  const entries = useMemo(() => [...state.log].reverse(), [state.log])
  const points = useMemo<[number, number][]>(() => {
    if (entries.length < 2) return []
    const visible = entries.reduce((sum, e) => sum + e.xp, 0)
    let running = Math.max(0, state.xp - visible)
    const out: [number, number][] = [[entries[0].t, running]]
    for (const e of entries) {
      running += e.xp
      out.push([e.t, running])
    }
    return out
  }, [entries, state.xp])
  const option = useMemo(() => (points.length ? xpOption(points) : null), [points])

  return (
    <section
      aria-labelledby="xp-title"
      className="rounded-panel border border-line bg-surface p-6 md:p-8 lg:col-span-7"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="xp-title" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
          XP over time
        </h2>
        {points.length ? (
          <p className="font-mono text-[13px] text-fg-2 tabular-nums">{state.xp.toLocaleString('en-US')} XP</p>
        ) : null}
      </div>
      {option ? (
        <div className="mt-5">
          <EChart
            option={option}
            height={230}
            ariaLabel={`Line chart: total XP climbs to ${state.xp} XP across ${entries.length} recent entries`}
          />
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-center justify-center gap-3 rounded-control border border-dashed border-line-2 px-6 py-8 text-center text-fg-2">
          <div className="w-full max-w-sm text-fg-3">
            <EmptyLine />
          </div>
          <p className="text-[15px]">Finish an activity to start your XP line.</p>
        </div>
      )}
    </section>
  )
}
