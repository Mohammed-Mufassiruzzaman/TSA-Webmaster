import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

// Bordered surface for content. `raised` uses the lighter surface.
export default function Panel({
  raised = false,
  className,
  ...props
}: ComponentPropsWithoutRef<'div'> & { raised?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-panel border border-line p-6 md:p-7',
        raised ? 'bg-paper-2' : 'bg-surface',
        className,
      )}
      {...props}
    />
  )
}
