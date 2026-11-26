// Adapted from watermelon (https://ui.watermelon.sh/r/onboarding-checklist.json), MIT. Restyled for Unboxed.
// Collapsible checklist. Each row is a link, and finished rows are checked and struck through.
import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ChecklistStep {
  id: string
  title: string
  href: string
  isCompleted: boolean
}

interface ChecklistProps {
  steps: ChecklistStep[]
  title: string
  className?: string
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const

export function OnboardingChecklist({ steps, title, className }: ChecklistProps) {
  const [open, setOpen] = useState(true)
  const reduce = useReducedMotion()
  const done = steps.filter((s) => s.isCompleted).length
  const total = steps.length

  return (
    <div className={cn('overflow-hidden rounded-[16px] border border-line bg-surface/80', className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 hover-fine:bg-white/[0.03]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.75}
            className={cn('size-4 shrink-0 text-fg-3 transition-transform duration-200 ease-out', !open && '-rotate-90')}
          />
          <span className="truncate text-[15px] font-medium text-fg">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <span className="flex gap-[3px]" aria-hidden="true">
            {steps.map((s) => (
              <span
                key={s.id}
                className={cn('h-3.5 w-[3px] rounded-full transition-colors duration-500', s.isCompleted ? 'bg-good' : 'bg-line-2')}
              />
            ))}
          </span>
          <span className="min-w-10 text-right font-mono text-[13px] text-fg-2 tabular-nums">
            {done}/{total}
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.ul
            key="list"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="overflow-hidden border-t border-line"
          >
            {steps.map((step, index) => (
              <li key={step.id} className="border-b border-line last:border-b-0">
                <Link
                  to={step.href}
                  className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-[background-color,transform] duration-150 ease-out hover-fine:bg-white/[0.03] active:scale-[0.99]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {step.isCompleted ? (
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-good text-accent-ink">
                        <Check aria-hidden="true" strokeWidth={2.5} className="size-3.5" />
                      </span>
                    ) : (
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line-2 font-mono text-[12px] text-fg-2 tabular-nums">
                        {index + 1}
                      </span>
                    )}
                    <span
                      className={cn(
                        'truncate text-[15px]',
                        step.isCompleted ? 'text-fg-3 line-through decoration-fg-3' : 'text-fg',
                      )}
                    >
                      {step.title}
                    </span>
                  </span>
                  {step.isCompleted ? null : (
                    <ChevronRight
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="size-4 shrink-0 text-fg-3 transition-transform duration-200 ease-out hover-fine:translate-x-0.5 hover-fine:text-fg"
                    />
                  )}
                </Link>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default OnboardingChecklist
