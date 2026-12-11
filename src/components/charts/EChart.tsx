import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import * as echarts from 'echarts/core'
import type { ECharts, EChartsCoreOption } from 'echarts/core'
import { BarChart, GaugeChart, LineChart, PieChart, RadarChart, ScatterChart } from 'echarts/charts'
import {
  AriaComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { UNBOXED_THEME, registerUnboxedTheme } from './theme'

// Tree-shaken registration. Only the parts the activities and charts use.
echarts.use([
  BarChart,
  LineChart,
  ScatterChart,
  RadarChart,
  GaugeChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  MarkLineComponent,
  MarkAreaComponent,
  TitleComponent,
  DatasetComponent,
  AriaComponent,
  CanvasRenderer,
])
registerUnboxedTheme()

export { echarts }
export type { ECharts, EChartsCoreOption }

export interface EChartProps {
  option: EChartsCoreOption
  height: number | string
  className?: string
  ariaLabel: string
  onReady?: (chart: ECharts) => void
}

const MOTION_ON: Partial<EChartsCoreOption> = {
  animation: true,
  animationDuration: 700,
  animationEasing: 'cubicOut',
  animationDurationUpdate: 500,
  animationEasingUpdate: 'cubicInOut',
}

// One chart wrapper for the whole site. Canvas renderer, light theme, tooltips
// rendered as rich text (never HTML), and no animation when reduced motion is on.
// Callers should memoize `option`: each new object is sent to setOption.
export function EChart({ option, height, className, ariaLabel, onReady }: EChartProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<ECharts | null>(null)
  const readyRef = useRef(onReady)
  const reduced = useReducedMotion()

  useEffect(() => {
    readyRef.current = onReady
  }, [onReady])

  // Init and dispose once per mount.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const dpr = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    const chart = echarts.init(host, UNBOXED_THEME, { renderer: 'canvas', devicePixelRatio: dpr })
    chartRef.current = chart
    readyRef.current?.(chart)

    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(host)

    return () => {
      observer.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  // Push option changes into the chart.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    const finalOption: EChartsCoreOption = reduced
      ? { ...option, animation: false }
      : { ...MOTION_ON, ...option }
    chart.setOption(finalOption, { notMerge: false, lazyUpdate: true })
  }, [option, reduced])

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={className ? `relative w-full min-w-0 ${className}` : 'relative w-full min-w-0'}
      style={{ height }}
    >
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  )
}

export default EChart
