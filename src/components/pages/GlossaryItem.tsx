import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import type { GlossaryTerm } from '@/content/glossary'
import { cn } from '@/lib/utils'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

// One glossary term. The root carries the term id so /glossary#id can scroll to it.
export default function GlossaryItem({
  term,
  open,
  onToggle,
}: {
  term: GlossaryTerm
  open: boolean
  onToggle: () => void
}) {
  const reduce = useReducedMotion()
  const panelId = `${term.id}-panel`

  return (
    <li id={term.id} className="scroll-mt-28 border-b border-line last:border-b-0">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-4 py-5 text-left text-fg transition-colors duration-200 hover-fine:text-accent-2"
        >
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-[18px] font-medium tracking-[-0.01em]">{term.term}</span>
            <span className="font-mono text-[13px] text-fg-3">{term.id}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.75}
            className={cn(
              'size-5 shrink-0 text-fg-3 transition-transform duration-300 ease-out',
              open && 'rotate-180 text-accent-2',
            )}
          />
        </button>
      </h2>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="panel"
            id={panelId}
            role="region"
            aria-label={term.term}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="max-w-[68ch] pb-7">
              <p className="text-[17px] leading-[1.65] text-fg-2">{term.definition}</p>
              <p className="mt-4 text-[16px] leading-[1.6] text-fg-2">
                <span className="font-medium text-fg">Example:</span> {term.example}
              </p>
              <p className="mt-5">
                <Link
                  to={term.lesson.url}
                  className="inline-flex items-center gap-2 text-[15px] text-fg underline decoration-line-2 underline-offset-4 transition-colors duration-200 hover-fine:text-accent-2"
                >
                  See it in the lesson: {term.lesson.title}
                </Link>
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  )
}
