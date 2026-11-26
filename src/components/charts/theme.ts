import { registerTheme } from 'echarts/core'

// Canvas cannot read CSS custom properties, so these hex values mirror the
// tokens in src/styles/globals.css (section 2.1 of the spec). Keep them in sync.
export const chartColors = {
  fg: '#f5f6f8',
  fg2: '#b4b8c5',
  fg3: '#7d8292',
  surface2: '#161923',
  line: 'rgba(255, 255, 255, 0.08)',
  line2: 'rgba(255, 255, 255, 0.16)',
  accent: '#6b8cff',
  accent2: '#a9bcff',
  m1: '#7aa2ff',
  m2: '#ffb45e',
  m3: '#4fe3a6',
  good: '#4fe3a6',
  bad: '#ff7a85',
} as const

export const UNBOXED_THEME = 'unboxed'

const mono = '"Geist Mono Variable", ui-monospace, monospace'

const axis = {
  axisLine: { lineStyle: { color: chartColors.line2 } },
  axisTick: { lineStyle: { color: chartColors.line2 } },
  axisLabel: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 },
  splitLine: { lineStyle: { color: chartColors.line } },
  minorSplitLine: { lineStyle: { color: chartColors.line } },
  nameTextStyle: { color: chartColors.fg3, fontFamily: mono, fontSize: 12 },
}

const unboxedTheme = {
  color: [chartColors.accent, chartColors.m1, chartColors.m2, chartColors.m3, chartColors.accent2],
  backgroundColor: 'transparent',
  textStyle: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 },
  title: {
    textStyle: { color: chartColors.fg, fontFamily: mono, fontSize: 13 },
    subtextStyle: { color: chartColors.fg3, fontFamily: mono, fontSize: 12 },
  },
  legend: { textStyle: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 } },
  categoryAxis: axis,
  valueAxis: axis,
  logAxis: axis,
  timeAxis: axis,
  markLine: {
    lineStyle: { color: chartColors.fg3 },
    label: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 },
  },
  markArea: {
    itemStyle: { color: 'rgba(107, 140, 255, 0.12)' },
    label: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 },
  },
  tooltip: {
    // richText renders the tooltip through canvas, so no innerHTML is involved.
    renderMode: 'richText',
    backgroundColor: chartColors.surface2,
    borderColor: chartColors.line2,
    borderWidth: 1,
    borderRadius: 12,
    padding: [8, 10],
    textStyle: { color: chartColors.fg, fontFamily: mono, fontSize: 12 },
    axisPointer: {
      lineStyle: { color: chartColors.line2 },
      crossStyle: { color: chartColors.line2 },
    },
  },
}

let registered = false

// Registers the dark theme once. Safe to call many times.
export function registerUnboxedTheme(): void {
  if (registered) return
  registerTheme(UNBOXED_THEME, unboxedTheme)
  registered = true
}
