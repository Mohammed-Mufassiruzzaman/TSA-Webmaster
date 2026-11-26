import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import Button from '@/components/ui/Button'
import { EChart, type EChartsCoreOption } from '@/components/charts/EChart'
import { chartColors } from '@/components/charts/theme'
import { completeActivity } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'
import { useAnimatedNumber } from './b/useAnimatedNumber'
import { COLS, GOAL, ROWS, accuracy, makeSongs, predict } from './b/songs'

export interface LabelLabProps {
  lessonKey: string
  title: string
  hint: string
}

const W = 480
const H = 340
const PAD = 34
// Hit radius of each point, in viewBox units: about 32px across at 390px wide and 25px at 320px.
const HIT_R = 24

// Forty seeded songs. The same list for every visitor.
const SONGS = makeSongs()
const TOTAL = SONGS.length

// The decision map: a 24 x 16 grid of cells, each with its centre in 0 to 1 units.
const CW = (W - PAD - 10) / COLS
const CH = (H - PAD - 10) / ROWS
const CELLS = Array.from({ length: COLS * ROWS }, (_, k) => {
  const c = k % COLS
  const r = Math.floor(k / COLS)
  return {
    k,
    x: (c + 0.5) / COLS,
    y: 1 - (r + 0.5) / ROWS,
    px: PAD + c * CW,
    py: 10 + r * CH,
  }
})

const toPx = (x: number) => PAD + x * (W - PAD - 10)
const toPy = (y: number) => H - PAD - y * (H - PAD - 10)

type Labels = (boolean | null)[]
interface HistoryPoint {
  x: number
  y: number
}

// Labelling teaches a tiny k-nearest-neighbours model. Goal is 90% of songs guessed right.
export function LabelLab({ lessonKey, title, hint }: LabelLabProps) {
  const reduced = useReducedMotion()
  const progress = useProgress()
  const [labels, setLabels] = useState<Labels>(() => SONGS.map(() => null))
  const [spoiled, setSpoiled] = useState(false)
  const [history, setHistory] = useState<HistoryPoint[]>([{ x: 0, y: 0 }])

  const known = labels.filter((l) => l !== null).length
  const acc = useMemo(() => accuracy(SONGS, labels), [labels])
  const accPct = acc === null ? 0 : Math.round(acc * 100)
  const shownAcc = Math.round(useAnimatedNumber(accPct))

  const goalReached = acc !== null && acc >= GOAL && !spoiled
  const done = Boolean(progress.activities[lessonKey])

  useEffect(() => {
    if (goalReached) completeActivity(lessonKey, 'Trained a model with labels')
  }, [goalReached, lessonKey])

  const cellGuess = useMemo(() => CELLS.map((cell) => predict(SONGS, labels, cell.x, cell.y)), [labels])

  const option = useMemo<EChartsCoreOption>(
    () => ({
      grid: { left: 44, right: 22, top: 18, bottom: 40 },
      xAxis: {
        type: 'value',
        name: 'Labels so far',
        nameLocation: 'middle',
        nameGap: 26,
        min: 0,
        max: TOTAL,
        interval: 5,
        axisLabel: { color: chartColors.fg3, fontSize: 12 },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        interval: 25,
        axisLabel: { color: chartColors.fg3, fontSize: 12, formatter: '{value}%' },
        splitLine: { lineStyle: { color: chartColors.line } },
      },
      tooltip: { trigger: 'item', formatter: '{c}% after {b}' },
      series: [
        {
          type: 'line',
          name: 'Accuracy',
          data: history.map((p) => [p.x, p.y]),
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: true,
          lineStyle: { width: 2, color: chartColors.accent },
          itemStyle: { color: chartColors.accent },
          markLine: {
            symbol: 'none',
            silent: true,
            lineStyle: { type: 'dashed', color: chartColors.fg2, width: 1 },
            data: [
              {
                yAxis: GOAL,
                label: { formatter: 'Goal', position: 'insideEndTop', color: chartColors.fg2, fontSize: 12 },
              },
            ],
          },
        },
      ],
    }),
    [history],
  )

  function commit(next: Labels, nextSpoiled: boolean) {
    setLabels(next)
    setSpoiled(nextSpoiled)
    const a = accuracy(SONGS, next)
    const n = next.filter((l) => l !== null).length
    setHistory((h) => [...h, { x: n, y: a === null ? 0 : Math.round(a * 100) }])
  }

  function labelSong(i: number) {
    if (labels[i] !== null) return
    const next = labels.slice()
    next[i] = SONGS[i].like
    commit(next, spoiled)
  }

  // Mouse and touch clicks go to the nearest song within the hit radius, so overlapping
  // hit areas never label a song the learner did not press. Keyboard and assistive clicks
  // (detail 0) reach each song's own button instead.
  function pickNearest(event: MouseEvent<SVGSVGElement>) {
    if (event.detail === 0) return
    const svg = event.currentTarget
    const ctm = svg.getScreenCTM()
    if (!ctm) return
    const pt = svg.createSVGPoint()
    pt.x = event.clientX
    pt.y = event.clientY
    const local = pt.matrixTransform(ctm.inverse())
    let best = -1
    let bestD = Infinity
    SONGS.forEach((song, i) => {
      const d = Math.hypot(toPx(song.x) - local.x, toPy(song.y) - local.y)
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    if (best >= 0 && bestD <= HIT_R) labelSong(best)
  }

  function labelRandom() {
    const open = labels.flatMap((l, i) => (l === null ? [i] : []))
    if (!open.length) return
    labelSong(open[Math.floor(Math.random() * open.length)])
  }

  function spoilOrFix() {
    if (spoiled) {
      commit(
        labels.map((l, i) => (l === null ? null : SONGS[i].like)),
        false,
      )
      return
    }
    const next = labels.slice()
    let count = 0
    for (let i = 0; i < next.length && count < 5; i += 1) {
      if (next[i] !== null) {
        next[i] = !SONGS[i].like
        count += 1
      }
    }
    commit(next, true)
  }

  function startOver() {
    setLabels(SONGS.map(() => null))
    setSpoiled(false)
    setHistory([{ x: 0, y: 0 }])
  }

  let status: string
  if (acc === null) {
    status = 'Tap any dot to label that song. The model starts guessing after the first label.'
  } else if (spoiled) {
    status = 'Five labels are now wrong, and the model learned from them. Fix them to see the accuracy recover.'
  } else if (acc >= GOAL) {
    status = `Goal reached with ${known} labels. The model never saw the rule. It only saw your examples.`
  } else {
    status = 'Keep labelling until the model gets 90% right. Dots near the border between blue and grey teach it the most.'
  }

  return (
    <ActivityPanel id={`activity-label-lab-${lessonKey}`} title={title} hint={hint} done={done} data-activity="label-lab">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          onClick={pickNearest}
          aria-label="Forty songs plotted by tempo and energy. Press a dot to label the song."
          className="block h-auto w-full select-none"
        >
          <g aria-hidden="true">
            {CELLS.map((cell, idx) => {
              const g = cellGuess[idx]
              return (
                <g key={cell.k}>
                  <rect
                    x={cell.px}
                    y={cell.py}
                    width={CW + 0.5}
                    height={CH + 0.5}
                    style={{ fill: 'var(--color-accent)', fillOpacity: 0.22 }}
                    className={cn(
                      'transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
                      g === true ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <rect
                    x={cell.px}
                    y={cell.py}
                    width={CW + 0.5}
                    height={CH + 0.5}
                    style={{ fill: 'var(--color-fg)', fillOpacity: 0.06 }}
                    className={cn(
                      'transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
                      g === false ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </g>
              )
            })}
          </g>

          <g aria-hidden="true">
            <line x1={PAD} y1={H - PAD} x2={W - 10} y2={H - PAD} style={{ stroke: 'var(--color-line-2)' }} strokeWidth={1.5} />
            <line x1={PAD} y1={10} x2={PAD} y2={H - PAD} style={{ stroke: 'var(--color-line-2)' }} strokeWidth={1.5} />
            <text x={PAD} y={H - 10} className="fill-fg-3 font-mono text-[12px]">
              Slow
            </text>
            <text x={(PAD + W - 10) / 2} y={H - 10} textAnchor="middle" className="fill-fg-3 font-mono text-[12px]">
              Tempo
            </text>
            <text x={W - 10} y={H - 10} textAnchor="end" className="fill-fg-3 font-mono text-[12px]">
              Fast
            </text>
            <text x={12} y={H - PAD} transform={`rotate(-90 12 ${H - PAD})`} className="fill-fg-3 font-mono text-[12px]">
              Calm
            </text>
            <text x={12} y={(H - PAD + 10) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(H - PAD + 10) / 2})`} className="fill-fg-3 font-mono text-[12px]">
              Energy
            </text>
            <text x={12} y={16} textAnchor="end" transform="rotate(-90 12 16)" className="fill-fg-3 font-mono text-[12px]">
              Loud
            </text>
          </g>

          {SONGS.map((song, i) => {
            const label = labels[i]
            const state = label === null ? 'unknown' : label ? 'like' : 'skip'
            const cx = toPx(song.x)
            const cy = toPy(song.y)
            const press = () => labelSong(i)
            // Pointer clicks are handled by the svg (nearest point). Keyboard and assistive clicks come here.
            const onClick = (event: MouseEvent<SVGGElement>) => {
              if (event.detail === 0) press()
            }
            const onKey = (event: KeyboardEvent<SVGGElement>) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                press()
              }
            }
            const fill = state === 'like' ? 'var(--color-accent)' : state === 'skip' ? 'var(--color-fg-3)' : 'var(--color-surface-2)'
            const stroke = state === 'like' ? 'var(--color-accent-2)' : state === 'skip' ? 'var(--color-fg-3)' : 'var(--color-fg-2)'
            return (
              <g
                key={i}
                role="button"
                tabIndex={0}
                data-point
                data-state={state}
                aria-label={
                  label === null
                    ? `Song ${i + 1}, not labelled. Press to label it.`
                    : `Song ${i + 1}, labelled ${label ? 'like' : 'skip'}.`
                }
                aria-disabled={label !== null ? true : undefined}
                onClick={onClick}
                onKeyDown={onKey}
                className="group cursor-pointer outline-none"
              >
                <circle cx={cx} cy={cy} r={HIT_R} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={13}
                  fill="none"
                  style={{ stroke: 'var(--color-accent-2)' }}
                  strokeWidth={2}
                  className="opacity-0 group-focus-visible:opacity-100"
                />
                <motion.circle
                  key={state}
                  cx={cx}
                  cy={cy}
                  r={7.5}
                  style={{ fill, stroke, strokeWidth: 1.5, transformOrigin: 'center', transformBox: 'fill-box' }}
                  initial={state === 'unknown' || reduced ? false : { scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={reduced ? { duration: 0 } : { type: 'spring', duration: 0.45, bounce: 0.2 }}
                />
              </g>
            )
          })}
        </svg>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span
              data-lab-accuracy
              className="font-mono text-[clamp(3rem,7vw,4.5rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums text-fg"
            >
              {shownAcc}%
            </span>
            <span className="text-[14px] text-fg-2">of the 40 songs guessed right</span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-fg" data-lab-count>
              {known}
            </span>
            <span className="text-[14px] text-fg-2">songs labelled by you</span>
          </div>

          <ul className="flex flex-col gap-2 text-[14px] text-fg-2">
            <li className="flex items-center gap-3">
              <span className="inline-block h-3 w-5 rounded-[4px] bg-accent/25" aria-hidden="true" />
              Like (blue area: the model guesses like)
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-block h-3 w-5 rounded-[4px] bg-fg/[0.06]" aria-hidden="true" />
              Skip (grey area: the model guesses skip)
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-block h-3 w-3 rounded-full border border-fg-2" aria-hidden="true" />
              Not labelled yet
            </li>
          </ul>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[12px] tracking-[0.06em] text-fg-3 uppercase">Accuracy as you label</span>
            <div className="h-[200px]">
              <EChart
                option={option}
                height="100%"
                ariaLabel={`Line chart of accuracy as labels are added. Current accuracy ${accPct} percent. Goal is 90 percent.`}
              />
            </div>
          </div>
        </div>
      </div>

      <p role="status" className="mt-6 min-h-[1.5em] text-[15px] leading-relaxed text-fg-2">
        {status}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="primary" data-lab-random onClick={labelRandom} disabled={known === TOTAL}>
          Label a random song
        </Button>
        <Button variant="ghost" data-lab-spoil onClick={spoilOrFix} disabled={known < 5}>
          {spoiled ? 'Fix the wrong labels' : 'Add five wrong labels'}
        </Button>
        <Button variant="ghost" data-lab-reset onClick={startOver}>
          Start over
        </Button>
      </div>
    </ActivityPanel>
  )
}

export default LabelLab
