import { Fragment, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check } from 'lucide-react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import type { PromptLabData } from '@/content/types'
import { completeActivity, earnBadge } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/components/quiz/shared'

export interface PromptLabProps {
  lessonKey: string
  title: string
  hint: string
  data: PromptLabData
}

// Same labels as the first version of the site, indexed by how many parts are on.
const LABELS = ['Vague', 'Thin', 'Getting there', 'Solid', 'Solid', 'Strong', 'Full strength']

// Each character fades in, 12ms apart, capped at 400ms for the whole part.
// Runs once when the part is switched on. WAAPI keeps it off the React render path.
function TypedPart({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const chars = Array.from(ref.current?.querySelectorAll<HTMLElement>('[data-ch]') ?? [])
    const fade = 120
    const step = chars.length > 1 ? Math.min(12, (400 - fade) / (chars.length - 1)) : 0
    chars.forEach((ch, i) =>
      ch.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: fade,
        delay: i * step,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
        fill: 'backwards',
      }),
    )
  }, [])
  return (
    <span ref={ref}>
      {Array.from(text).map((ch, i) => (
        <span key={i} data-ch="">
          {ch}
        </span>
      ))}
    </span>
  )
}

// Ported from prompt-lab.js in the first, hand-coded version of this site. Ingredients switch on and off. The sample reply
// is written by us, not generated, and changes with how many are on. Full
// strength completes the activity and awards the Prompt Smith pin.
export function PromptLab({ lessonKey, title, hint, data }: PromptLabProps) {
  const reduce = useReducedMotion()
  const progress = useProgress()
  const [on, setOn] = useState<boolean[]>(() => data.parts.map(() => false))

  const total = data.parts.length
  const count = on.filter(Boolean).length
  const full = total > 0 && count === total
  const tier = count <= 1 ? 0 : count <= 4 ? 1 : 2
  const strengthLabel = `${LABELS[Math.min(count, LABELS.length - 1)]} (${count} of ${total})`
  const enabled = data.parts.map((_, i) => i).filter((i) => on[i])
  const done = Boolean(progress.activities[lessonKey]) || full

  useEffect(() => {
    if (!full) return
    completeActivity(lessonKey, 'Built a full-strength prompt')
    earnBadge('prompt-smith')
  }, [full, lessonKey])

  const toggle = (i: number) => setOn((prev) => prev.map((v, j) => (j === i ? !v : v)))

  return (
    <ActivityPanel
      id={`activity-prompt-lab-${lessonKey}`}
      title={title}
      hint={hint}
      done={done}
      data-activity="prompt-lab"
      data-lesson={lessonKey}
    >
      <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ul className="grid content-start gap-2.5">
          {data.parts.map((part, i) => (
            <li key={part.name}>
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-[12px] border px-4 py-3 transition-[border-color,background-color] duration-200 ease-out',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
                  on[i] ? 'border-accent/50 bg-accent/10' : 'border-line bg-surface-2 hover-fine:border-line-2',
                )}
              >
                <input
                  type="checkbox"
                  data-prompt-part=""
                  checked={on[i]}
                  onChange={() => toggle(i)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-[6px] border',
                    on[i] ? 'border-accent bg-accent text-accent-ink' : 'border-line-2',
                  )}
                >
                  {on[i] && <Check size={13} strokeWidth={1.75} />}
                </span>
                <span className="min-w-0">
                  <b className="block text-[15px] font-semibold text-fg">{part.name}</b>
                  <small className="block text-[14px] leading-snug text-fg-2">{part.hint}</small>
                </span>
              </label>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-5">
          <div className="rounded-[12px] border border-line bg-bg-2 p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[15px] font-semibold text-fg">Your prompt</p>
              <span aria-hidden="true" className="font-mono text-[13px] text-fg-3">
                prompt.txt
              </span>
            </div>
            <pre
              aria-live="polite"
              className="mt-4 min-h-[7rem] font-mono text-[14px] leading-7 whitespace-pre-wrap break-words text-fg"
            >
              {count === 0
                ? data.base
                : enabled.map((i, k) => (
                    <Fragment key={i}>
                      {k > 0 ? '\n' : null}
                      <TypedPart text={data.parts[i].text} />
                    </Fragment>
                  ))}
            </pre>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[13px] text-fg-2 tabular-nums">{strengthLabel}</span>
            </div>
            <div
              role="progressbar"
              aria-label="Prompt strength"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={count}
              aria-valuetext={strengthLabel}
              className="mt-2 grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${Math.max(total, 1)}, minmax(0, 1fr))` }}
            >
              {data.parts.map((_, i) => (
                <span key={i} className="relative h-2 overflow-hidden rounded-full bg-surface-2 ring-1 ring-line">
                  <motion.span
                    className="absolute inset-0 origin-left bg-accent"
                    initial={false}
                    animate={{ scaleX: i < count ? 1 : 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                  />
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[12px] border border-line bg-surface p-5">
            <p className="text-[15px] font-semibold text-fg">Sample reply (written by us, no live AI)</p>
            <div className="relative mt-3 min-h-[6.5rem]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={tier}
                  className="text-[16px] leading-relaxed text-fg-2"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, filter: 'blur(0px)' }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                >
                  {data.replies[tier]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </ActivityPanel>
  )
}
