import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Callout with a title and a short accent rule on the left.
export default function Note({
  title,
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<'aside'> & { title: string; children: ReactNode }) {
  return (
    <aside
      className={cn('rounded-panel border border-line border-l-4 border-l-accent bg-surface p-5', className)}
      {...props}
    >
      <p className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</p>
      <div className="mt-2 text-[15px] leading-relaxed text-fg-2">{children}</div>
    </aside>
  )
}
