import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import type { Module, Step } from '@/lib/course'
import { isDone } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'
import { EASE_OUT, HUE, HUE_INK } from './shared'

type Props = { mod: Module; steps: readonly Step[]; currentKey: string }
type DotState = 'done' | 'current' | 'upcoming'

// One step marker: filled with a check when done, a ring when current, hollow when still to come.
function StepDot({ state, color, ink }: { state: DotState; color: string; ink: string }) {
  const reduce = useReducedMotion()
  if (state === 'done') {
    return (
      <span
        aria-hidden="true"
        className="relative grid size-[19px] shrink-0 place-items-center rounded-full"
        style={{ background: color, color: ink }}
      >
        <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M3 8.5 6.5 12 13 4.5"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.1 }}
          />
        </svg>
      </span>
    )
  }
  if (state === 'current') {
    return (
      <span aria-hidden="true" className="relative grid size-[19px] shrink-0 place-items-center">
        {reduce ? null : (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ border: `1.5px solid ${color}` }}
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 2 }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.25 }}
          />
        )}
        <span className="size-[11px] rounded-full" style={{ background: color, boxShadow: `0 0 0 3px var(--color-paper)` }} />
      </span>
    )
  }
  return (
    <span
      aria-hidden="true"
      className="size-[19px] shrink-0 rounded-full border-[1.5px] border-line-2 bg-paper"
    />
  )
}

type Item = { step: Step; state: DotState; index: number }

// Module steps: a vertical stepper on desktop, a scrolling row of links on phones.
export default function StepRail({ mod, steps, currentKey }: Props) {
  const progress = useProgress()
  const color = HUE[mod.hue]
  const ink = HUE_INK[mod.hue]
  const items: Item[] = steps.map((step, index) => ({
    step,
    index,
    state: step.key === currentKey ? 'current' : isDone(step.key, progress) ? 'done' : 'upcoming',
  }))
  const label = (item: Item) => (item.state === 'done' ? ' (done)' : item.state === 'current' ? ' (you are here)' : '')

  return (
    <>
      <nav aria-label={`${mod.title} steps`} className="hidden lg:block" data-rail="desktop">
        <p className="font-mono text-[14px] text-fg-3">
          Module {mod.n}: {mod.title}
        </p>
        <ol className="relative mt-5">
          <span aria-hidden="true" className="absolute left-[8.75px] top-[14px] bottom-[14px] w-[1.5px] bg-line-2" />
          {items.map((item) => (
            <li key={item.step.key} className="relative">
              <Link
                to={item.step.url}
                aria-current={item.state === 'current' ? 'step' : undefined}
                className={cn(
                  'group flex items-center gap-3 rounded-[4px] py-2.5 pr-3 text-[16px] transition-colors duration-200',
                  item.state === 'current' ? 'text-fg' : 'text-fg-2 hover-fine:text-fg',
                )}
              >
                <StepDot state={item.state} color={color} ink={ink} />
                <span className={item.state === 'current' ? 'font-medium' : undefined}>
                  {item.step.title}
                  <span className="sr-only">{label(item)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <nav aria-label={`${mod.title} steps`} className="lg:hidden" data-rail="mobile">
        <ol className="-mx-[max(16px,4vw)] flex snap-x gap-2 overflow-x-auto px-[max(16px,4vw)] pb-2">
          {items.map((item) => (
            <li key={item.step.key} className="snap-start">
              <Link
                to={item.step.url}
                aria-current={item.state === 'current' ? 'step' : undefined}
                className={cn(
                  'relative flex items-center gap-2.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[15px] transition-colors duration-200',
                  item.state === 'current' ? 'border-ink bg-surface text-fg' : 'border-line-2 text-fg-2 hover-fine:text-fg',
                )}
              >
                <StepDot state={item.state} color={color} ink={ink} />
                <span>
                  {item.step.title}
                  <span className="sr-only">{label(item)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
