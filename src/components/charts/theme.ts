import { registerTheme } from 'echarts/core'

// Canvas cannot read CSS custom properties, so these hex values mirror the
// color tokens in src/styles/globals.css. Keep them in sync.
export const chartColors = {
  fg: '#0b1020',
  fg2: '#3b4256',
  fg3: '#5e6578',
  surface: '#ffffff',
  surface2: '#edebe3',
  line: 'rgba(11, 16, 32, 0.12)',
  line2: 'rgba(11, 16, 32, 0.24)',
  accent: '#1f45e0',
  accent2: '#1633b0',
  m1: '#1f45e0',
  m2: '#ffe24a',
  m3: '#2fbf8a',
  good: '#0c7450',
  bad: '#b82c3c',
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
  color: [chartColors.accent, chartColors.m2, chartColors.m3, chartColors.accent2, chartColors.fg3],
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
    itemStyle: { color: 'rgba(31, 69, 224, 0.12)' },
    label: { color: chartColors.fg2, fontFamily: mono, fontSize: 12 },
  },
  tooltip: {
    // richText draws the tooltip on the canvas, so no HTML is built for it.
    renderMode: 'richText',
    backgroundColor: chartColors.surface,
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

// Registers the light theme once. Safe to call many times.
export function registerUnboxedTheme(): void {
  if (registered) return
  registerTheme(UNBOXED_THEME, unboxedTheme)
  registered = true
}
