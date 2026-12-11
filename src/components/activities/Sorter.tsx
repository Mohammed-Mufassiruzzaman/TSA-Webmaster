import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, X } from 'lucide-react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import Button from '@/components/ui/Button'
import type { Sorted } from '@/content/types'
import type { BadgeId } from '@/lib/course'
import { completeActivity, earnBadge } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/components/quiz/shared'

export interface SorterProps {
  lessonKey: string
  title: string
  hint: string
  data: Sorted
  badge?: BadgeId
  badgeMaxMiss?: number
}

type Item = Sorted['items'][number]
interface Result {
  item: Item
  picked: string
  ok: boolean
}

// One card at a time on a deck. Choosing a bin shows the feedback. Next sends
// the card toward the side of the bin that was picked and brings up the next
// card. The summary completes the activity and awards the pin when the misses
// are within badgeMaxMiss.
export function Sorter({ lessonKey, title, hint, data, badge, badgeMaxMiss = 0 }: SorterProps) {
  const reduce = useReducedMotion()
  const progress = useProgress()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [phase, setPhase] = useState<'card' | 'summary'>('card')
  const [dir, setDir] = useState(0)

  const total = data.items.length
  const item = data.items[index]
  const last = index === total - 1
  const binLabel = (id: string) => data.bins.find((b) => b.id === id)?.label ?? id
  const done = Boolean(progress.activities[lessonKey])

  // Direction the card leaves in: -1 left, 1 right, 0 for a middle bin.
  const sideOf = (binId: string) => {
    const at = data.bins.findIndex((b) => b.id === binId)
    const mid = (data.bins.length - 1) / 2
    return at < mid ? -1 : at > mid ? 1 : 0
  }

  const choose = (binId: string) => {
    if (picked !== null || !item) return
    const ok = binId === item.bin
    setPicked(binId)
    setResults((prev) => [...prev, { item, picked: binId, ok }])
  }

  const advance = () => {
    if (picked === null) return
    if (last) {
      summary()
      return
    }
    setDir(sideOf(picked))
    setIndex((i) => i + 1)
    setPicked(null)
  }

  // Called after the last card is answered. `results` already holds that card.
  const summary = () => {
    const correct = results.filter((r) => r.ok).length
    const misses = results.length - correct
    completeActivity(lessonKey, data.doneLabel)
    if (badge && misses <= badgeMaxMiss) earnBadge(badge)
    setPhase('summary')
  }

  const again = () => {
    setIndex(0)
    setPicked(null)
    setResults([])
    setDir(0)
    setPhase('card')
  }

  const correctCount = results.filter((r) => r.ok).length
  const misses = results.length - correctCount
  const lastResult = results[results.length - 1]
  const showBadgeHint = phase === 'summary' && Boolean(badge) && misses > badgeMaxMiss

  const cardVariants = {
    enter: reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 },
    center: { opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 },
    exit: (d: number) =>
      reduce
        ? { opacity: 0 }
        : d === 0
          ? { opacity: 0, scale: 0.95, y: -24 }
          : { opacity: 0, x: d * 120, rotate: d * 8 },
  }

  return (
    <ActivityPanel
      id={`activity-sorter-${lessonKey}`}
      title={title}
      hint={hint}
      done={done}
      data-activity="sorter"
      data-lesson={lessonKey}
    >
      {phase === 'card' && item && (
        <>
          <p data-sorter-count className="font-mono text-[13px] tabular-nums text-fg-2">
            Card {index + 1} of {total}
          </p>

          <div className="relative mt-4">
            {total - index > 2 && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-full rounded-control border border-line-2 bg-white"
                style={{ transform: 'translateY(12px) scale(0.94)' }}
              />
            )}
            {total - index > 1 && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-full rounded-control border border-line-2 bg-white"
                style={{ transform: 'translateY(6px) scale(0.97)' }}
              />
            )}
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              <motion.div
                key={index}
                custom={dir}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.26, ease: EASE_OUT }}
                className="relative z-10 min-h-[9rem] rounded-control border border-line-2 bg-white p-6 md:p-8"
              >
                <p className="text-[20px] leading-snug font-medium tracking-[-0.015em] text-fg md:text-[24px]">
                  {item.text}
                </p>
                {item.note && <small className="mt-3 block text-[14px] text-fg-3">{item.note}</small>}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="Choose a bin">
            {data.bins.map((bin) => (
              <Button
                key={bin.id}
                variant="ghost"
                data-bin={bin.id}
                disabled={picked !== null}
                aria-pressed={picked === bin.id}
                onClick={() => choose(bin.id)}
                className={cn(
                  'min-w-[9rem] flex-1',
                  picked !== null && bin.id === item.bin && 'border-good text-fg',
                  picked === bin.id && bin.id === item.bin && 'bg-good-bg',
                  picked === bin.id && bin.id !== item.bin && 'border-bad bg-bad-bg text-fg',
                )}
              >
                {bin.label}
              </Button>
            ))}
          </div>

          <p
            role="status"
            className={cn(
              'mt-5 min-h-6 text-[15px] leading-relaxed',
              picked !== null && lastResult?.ok ? 'text-good' : picked !== null ? 'text-bad' : 'text-fg-2',
            )}
          >
            {picked !== null && lastResult && (
              <>
                <b className="font-semibold">
                  {lastResult.ok ? 'Right. ' : `Not quite. This one is "${binLabel(item.bin)}". `}
                </b>
                {item.why}
              </>
            )}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            {picked !== null && (
              <Button variant="accent" onClick={advance} data-sorter-next>
                {last ? 'See my results' : 'Next card'}
              </Button>
            )}
          </div>
        </>
      )}

      {phase === 'summary' && (
        <>
          <p data-sorter-count className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
            You sorted {correctCount} of {results.length} correctly.
          </p>
          <ul className="mt-5 grid gap-2">
            {results.map((r, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center gap-3 rounded-control border border-line-2 bg-white px-4 py-3 text-[15px] text-fg-2"
              >
                <span
                  aria-label={r.ok ? 'Correct' : 'Missed'}
                  className={cn('grid size-6 shrink-0 place-items-center rounded-full', r.ok ? 'bg-good-bg text-good' : 'bg-bad-bg text-bad')}
                >
                  {r.ok ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <X size={14} strokeWidth={1.75} aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">{r.item.text}</span>
                <span className="font-mono text-[13px] text-fg-3">{binLabel(r.item.bin)}</span>
              </li>
            ))}
          </ul>
          {showBadgeHint && (
            <p role="status" className="mt-5 text-[15px] text-fg-2">
              {`Miss ${badgeMaxMiss === 0 ? 'none' : `no more than ${badgeMaxMiss}`} to earn the pin.`}
            </p>
          )}
          <div className="mt-6">
            <Button variant="ghost" onClick={again}>
              Sort again
            </Button>
          </div>
        </>
      )}
    </ActivityPanel>
  )
}
