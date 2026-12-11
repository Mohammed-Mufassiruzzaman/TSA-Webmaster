import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { Check, X } from 'lucide-react'
import { STEPS, type Step } from '@/lib/course'
import { cn } from '@/lib/utils'

// Shared by the quick check and the checkpoint. Easing and option rows live here
// so both quizzes move and look the same.

export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]
export const LETTERS = ['a', 'b', 'c', 'd'] as const

// The step after this one in the course order.
export function nextStepAfter(key: string): Step | undefined {
  const i = STEPS.findIndex((s) => s.key === key)
  return STEPS[i + 1]
}

export type OptionTone = 'idle' | 'right' | 'wrong'

export interface QuizOptionProps {
  letter: string
  name: string
  checked: boolean
  disabled: boolean
  tone: OptionTone
  mark?: string
  // Changes each time this row is wrongly picked, which replays the shake.
  shakeId?: number
  onPick: () => void
  children: ReactNode
}

// One answer row. The radio is a real <input type="radio"> for keyboard users;
// the row is the visible target. Tone and mark text carry the meaning, so the
// result never depends on color alone.
export function QuizOption({
  letter,
  name,
  checked,
  disabled,
  tone,
  mark,
  shakeId = 0,
  onPick,
  children,
}: QuizOptionProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLLabelElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!shakeId || reduce || !el) return
    const controls = animate(el, { x: [0, -6, 5, -3, 0] }, { duration: 0.32, ease: EASE_OUT })
    return () => controls.stop()
  }, [shakeId, reduce])

  const Icon = tone === 'right' ? Check : tone === 'wrong' ? X : null

  return (
    <label
      ref={ref}
      className={cn(
        'flex items-start gap-3 rounded-control border px-4 py-3.5 text-[16px] leading-snug transition-[border-color,background-color,color,transform] duration-150 ease-out',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
        tone === 'idle' && 'border-line-2 bg-white text-fg-2',
        tone === 'idle' && checked && 'border-accent bg-accent/10 text-fg',
        tone === 'idle' && !disabled && 'cursor-pointer',
        tone === 'idle' && !disabled && !checked && 'hover-fine:border-fg-3 hover-fine:text-fg',
        tone === 'idle' && !disabled && 'motion-safe:active:scale-[0.99]',
        tone === 'idle' && disabled && 'cursor-not-allowed',
        tone === 'right' && 'border-good bg-good-bg text-fg',
        tone === 'wrong' && 'border-bad bg-bad-bg text-fg',
      )}
    >
      <input
        type="radio"
        name={name}
        value={letter}
        checked={checked}
        disabled={disabled}
        onChange={onPick}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'mt-px grid size-7 shrink-0 place-items-center rounded-control border font-mono text-[12px] transition-[border-color,background-color,color] duration-150 ease-out',
          tone === 'idle' && checked && 'border-accent bg-accent text-accent-ink',
          tone === 'idle' && !checked && 'border-line-2 text-fg-2',
          tone === 'right' && 'border-good bg-good text-white',
          tone === 'wrong' && 'border-bad bg-bad text-white',
        )}
      >
        {letter.toUpperCase()}
      </span>
      <span className="min-w-0 flex-1 pt-0.5">{children}</span>
      {mark && (
        <span className="ml-auto flex shrink-0 items-center gap-1.5 pt-1 font-mono text-[12px] tracking-[0.02em] whitespace-nowrap">
          {Icon && (
            <motion.span
              className="flex"
              initial={reduce ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
            </motion.span>
          )}
          {mark}
        </span>
      )}
    </label>
  )
}

// Explanation that opens under an answer. Height and opacity, 250ms.
export function Explain({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="overflow-hidden"
      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
      animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
    >
      <div className="mt-3 rounded-control border border-line-2 bg-paper p-4 text-[15px] leading-relaxed text-fg-2">
        {children}
      </div>
    </motion.div>
  )
}
