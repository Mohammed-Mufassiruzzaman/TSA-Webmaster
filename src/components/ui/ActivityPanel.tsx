import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import Pill from './Pill'

export interface ActivityPanelProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  id: string
  title: string
  xp?: number
  hint?: ReactNode
  done?: boolean
  children?: ReactNode
}

// The workbench frame for every interactive activity and quiz: a square-cornered
// panel with an ink line and a packing label tab at the top-left that names the
// activity. Extra data-* attributes (data-activity, data-quiz) pass through.
export default function ActivityPanel({ id, title, xp, hint, done = false, className, children, ...props }: ActivityPanelProps) {
  return (
    <section
      id={id}
      data-done={done ? 'true' : undefined}
      className={cn('relative rounded-panel border border-ink bg-surface p-5 pt-7 md:p-7 md:pt-8', className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="inline-flex items-center rounded-control border border-ink bg-kraft px-2.5 py-1 font-mono text-[13px] leading-tight font-medium tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {xp !== undefined && <Pill tone="m2">+{xp} XP</Pill>}
        {done && (
          <Pill tone="good">
            <Check size={13} strokeWidth={1.75} aria-hidden="true" />
            Done
          </Pill>
        )}
      </div>
      {hint && <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-fg-2">{hint}</p>}
      <div className="mt-5 border-t border-line pt-5">{children}</div>
    </section>
  )
}
