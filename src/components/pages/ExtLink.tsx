import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// A plain outside link. `link` has no scheme: the page always uses https.
export default function ExtLink({ link, className, children }: { link: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`https://${link}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'break-all text-fg-2 underline decoration-line-2 underline-offset-4 transition-colors duration-200 hover-fine:text-accent-2',
        className,
      )}
    >
      {children}
    </a>
  )
}
