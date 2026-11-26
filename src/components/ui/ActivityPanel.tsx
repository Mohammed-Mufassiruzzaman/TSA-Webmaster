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

// The frame for every interactive activity and quiz. Extra data-* attributes
// (data-activity, data-quiz) pass through to the root element.
export default function ActivityPanel({ id, title, xp, hint, done = false, className, children, ...props }: ActivityPanelProps) {
  return (
    <section
      id={id}
      data-done={done ? 'true' : undefined}
      className={cn(
        'relative overflow-hidden rounded-[16px] border border-line bg-surface/80 p-5 md:p-7',
        done && 'border-t-2 border-t-accent',
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-fg md:text-[22px]">{title}</h2>
        {xp !== undefined && <Pill tone="accent">+{xp} XP</Pill>}
        {done && (
          <Pill tone="good">
            <Check size={13} strokeWidth={1.75} aria-hidden="true" />
            Done
          </Pill>
        )}
      </div>
      {hint && <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-fg-2">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}
