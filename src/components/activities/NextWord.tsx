import { Fragment, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import Button from '@/components/ui/Button'
import { EChart, type EChartsCoreOption } from '@/components/charts/EChart'
import { chartColors } from '@/components/charts/theme'
import { bonus, completeActivity } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'
import { END, SEEDS, distribution, model, sample, type Choice } from './b/nextWordModel'
import './b/range.css'

export interface NextWordProps {
  lessonKey: string
  title: string
  hint: string
  mode?: 'lesson' | 'teaser'
}

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1]
const NOTICE = 'Notice that the model never checked whether the sentence was true. It only followed the odds.'
const TEASER_NOTE = 'That toast is how progress works here. Every lesson pays out XP like this.'

const shownWord = (w: string) => (w === END ? '(end)' : w)
const capital = (w: string) => w[0].toUpperCase() + w.slice(1)

// Next-word predictor. A bigram model runs in the browser and picks the next word
// from counted odds. Teaser mode (lessonKey "home") pays a bonus after four picks.
// Lesson mode completes the activity after seven words.
export function NextWord({ lessonKey, title, hint, mode = 'lesson' }: NextWordProps) {
  const reduced = useReducedMotion()
  const progress = useProgress()
  const uid = useId()
  const labelId = `${uid}-label`
  const tempId = `${uid}-temp`

  const [seedIndex, setSeedIndex] = useState(0)
  const [words, setWords] = useState<string[]>([SEEDS[0]])
  const [picks, setPicks] = useState(0)
  const [temperature, setTemperature] = useState(1)
  const [note, setNote] = useState('')

  const bodyRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const refocus = useRef(false)

  const last = words[words.length - 1]
  const finished = last === END

  const choices: Choice[] = useMemo(() => {
    if (finished) return []
    const row = model.get(last)
    if (!row) return []
    return distribution(row, temperature).slice(0, 5)
  }, [finished, last, temperature])

  const top = choices[0]?.p ?? 1
  const alreadyDone = mode === 'lesson' && Boolean(progress.activities[lessonKey])
  const shownNote = note || (finished && mode === 'lesson' ? NOTICE : '')
  const fill = ((temperature - 0.3) / 1.7) * 100

  const option = useMemo<EChartsCoreOption>(
    () => ({
      grid: { left: 96, right: 52, top: 4, bottom: 4 },
      xAxis: { type: 'value', min: 0, max: 100, show: false },
      yAxis: {
        type: 'category',
        inverse: true,
        data: choices.map((c) => shownWord(c.word)),
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { color: chartColors.fg, fontSize: 14, margin: 12 },
      },
      tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
      series: [
        {
          type: 'bar',
          barWidth: 16,
          data: choices.map((c, i) => ({
            value: Math.round(c.p * 100),
            itemStyle: {
              color: i === 0 ? chartColors.accent : 'rgba(245, 246, 248, 0.18)',
              borderRadius: [0, 8, 8, 0],
            },
          })),
          label: { show: true, position: 'right', formatter: '{c}%', color: chartColors.fg2, fontSize: 13 },
        },
      ],
    }),
    [choices],
  )

  // After a pick, keep keyboard focus in the list so the next pick is one key away.
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    const selector = finished ? '[data-nw-reset]' : '[data-nw-option]'
    bodyRef.current?.querySelector<HTMLButtonElement>(selector)?.focus()
  }, [words, finished])

  function add(word: string) {
    if (finished) return
    const next = [...words, word]
    const nextPicks = picks + 1
    setWords(next)
    setPicks(nextPicks)
    if (mode === 'teaser') {
      if (nextPicks >= 4 && bonus('home:try-it', 10, 'Tried the next-word demo')) setNote(TEASER_NOTE)
    } else if (next.filter((w) => w !== END).length >= 7) {
      completeActivity(lessonKey, 'Built a sentence one prediction at a time')
    }
  }

  function letModelPick() {
    if (finished) return
    const row = model.get(last)
    if (!row) return
    add(sample(distribution(row, temperature)))
  }

  function newSentence() {
    const nextSeed = (seedIndex + 1) % SEEDS.length
    setSeedIndex(nextSeed)
    setWords([SEEDS[nextSeed]])
    setNote('')
  }

  const transition = reduced ? { duration: 0 } : { duration: 0.35, ease: EASE }
  const wordIn = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : { initial: { opacity: 0, y: 6, filter: 'blur(4px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' } }

  return (
    <ActivityPanel
      id={`activity-next-word-${lessonKey}`}
      title={title}
      hint={hint}
      done={alreadyDone}
      data-activity="next-word"
      data-mode={mode}
    >
      <div ref={bodyRef}>
        <p
          data-nw-sentence
          aria-live="polite"
          className="min-h-[2.8em] font-mono text-[clamp(1.35rem,3.2vw,2rem)] leading-[1.4] tracking-[-0.01em] break-words text-fg"
        >
          {words.map((w, i) => {
            const display = i === 0 ? capital(w) : w
            const sep = i === 0 || w === END ? '' : ' '
            return (
              <Fragment key={`${seedIndex}-${i}`}>
                {sep}
                <motion.span
                  className="inline-block"
                  initial={wordIn.initial}
                  animate={wordIn.animate}
                  transition={{ duration: 0.2, ease: EASE }}
                >
                  {display}
                </motion.span>
              </Fragment>
            )
          })}
          {!finished && (
            <motion.span
              aria-hidden="true"
              className="ml-1 inline-block h-[0.95em] w-[0.08em] translate-y-[0.14em] bg-accent align-middle"
              animate={reduced ? undefined : { opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          )}
        </p>

        <p id={labelId} className="mt-6 text-[15px] text-fg-2">
          {finished ? 'The model chose to end the sentence.' : 'Most likely next words. Pick one.'}
        </p>

        <div className="mt-3 grid gap-6 md:grid-cols-2 md:items-start">
          <ul ref={listRef} aria-labelledby={labelId} className="flex flex-col gap-2">
            {choices.map((c, i) => {
              const pct = Math.round(c.p * 100)
              const name = c.word === END ? 'End the sentence' : c.word
              return (
                <li key={c.word} className="h-12">
                  <button
                    type="button"
                    data-nw-option
                    aria-label={`${name}, ${pct} percent`}
                    onClick={() => {
                      refocus.current = true
                      add(c.word)
                    }}
                    className={cn(
                      'grid h-full w-full grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_3.25rem] items-center gap-4',
                      'rounded-[12px] border border-line bg-surface-2/60 px-4 text-left',
                      'transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97]',
                      'hover-fine:border-line-2 hover-fine:bg-surface-2',
                    )}
                  >
                    <span className="truncate font-mono text-[15px] text-fg">{shownWord(c.word)}</span>
                    <span aria-hidden="true" className="relative h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.span
                        className={cn('absolute inset-0 origin-left rounded-full', i === 0 ? 'bg-accent' : 'bg-fg/[0.18]')}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: c.p / top }}
                        transition={transition}
                      />
                    </span>
                    <span className="text-right font-mono text-[14px] tabular-nums text-fg-2">{pct}%</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="h-[240px]">
            <EChart
              option={option}
              height="100%"
              ariaLabel={
                choices.length
                  ? `Bar chart of the most likely next words: ${choices
                      .map((c) => `${shownWord(c.word)} ${Math.round(c.p * 100)} percent`)
                      .join(', ')}`
                  : 'No next words. The sentence has ended.'
              }
            />
          </div>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor={tempId} className="text-[14px] text-fg-2">
                Temperature
              </label>
              <output htmlFor={tempId} className="font-mono text-[14px] tabular-nums text-fg">
                {temperature.toFixed(1)}
              </output>
            </div>
            <input
              id={tempId}
              type="range"
              data-nw-temp
              className="u-range"
              min="0.3"
              max="2"
              step="0.1"
              value={temperature}
              style={{ ['--fill']: `${fill}%` } as CSSProperties}
              onChange={(e) => setTemperature(Number(e.target.value))}
            />
            <div className="flex justify-between font-mono text-[12px] tracking-[0.06em] text-fg-3">
              <span>Predictable</span>
              <span>Surprising</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="subtle" data-nw-auto onClick={letModelPick} disabled={finished}>
              Let the model pick
            </Button>
            <Button variant="ghost" data-nw-reset onClick={newSentence}>
              New sentence
            </Button>
          </div>
        </div>

        <p role="status" className="mt-5 min-h-[1.5em] text-[15px] text-fg-2">
          {shownNote}
        </p>
      </div>
    </ActivityPanel>
  )
}

export default NextWord
