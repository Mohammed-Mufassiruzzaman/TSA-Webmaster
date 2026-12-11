import type { ReactNode } from 'react'
import Container from '@/components/ui/Container'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  // Kept so existing callers still compile. It is not shown: pages have no eyebrow.
  eyebrow?: string
  title: string
  // One sentence of fact under the title.
  lede?: ReactNode
  children?: ReactNode
  className?: string
}

// Top of every page: a large display title on the paper, one line of fact under it,
// and a hairline rule. The title does not animate.
export default function PageHeader({ title, lede, children, className }: PageHeaderProps) {
  return (
    <header className={cn('border-b border-line', className)}>
      <Container className="pt-14 pb-12 md:pt-20 md:pb-16">
        <h1 className="max-w-[18ch] text-[clamp(3rem,9vw,8.5rem)] leading-[0.92] font-medium tracking-[-0.05em] text-fg">
          {title}
        </h1>
        {lede ? <p className="mt-6 max-w-[46rem] text-[18px] leading-[1.55] text-fg-2">{lede}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </Container>
    </header>
  )
}
