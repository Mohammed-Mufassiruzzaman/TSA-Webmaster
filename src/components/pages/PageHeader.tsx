import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import DecryptedText from '@/components/reactbits/DecryptedText'
import Container from '@/components/ui/Container'
import { cn } from '@/lib/utils'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

interface PageHeaderProps {
  eyebrow: string
  title: string
  lede?: ReactNode
  children?: ReactNode
  className?: string
}

// Top of every page: a glow and faint grid behind it, a large title that
// scrambles into place once, and a short lede. Reduced motion shows plain text.
export default function PageHeader({ eyebrow, title, lede, children, className }: PageHeaderProps) {
  const reduce = useReducedMotion()
  const offset = reduce ? 0 : 10

  return (
    <header className={cn('relative isolate overflow-hidden border-b border-line', className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-32 -z-10 h-[560px] bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,color-mix(in_srgb,var(--color-accent)_28%,transparent),transparent_70%)]"
      />
      <Container className="pt-32 pb-14 md:pt-40 md:pb-20">
        <motion.p
          initial={{ opacity: 0, y: offset }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="font-mono text-[13px] tracking-[0.06em] text-accent-2 uppercase"
        >
          {eyebrow}
        </motion.p>
        <h1 className="mt-4 text-[clamp(2.8rem,7vw,6rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-fg">
          <DecryptedText
            text={title}
            animateOn="view"
            speed={34}
            maxIterations={12}
            sequential
            characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
          />
        </h1>
        {lede ? (
          <motion.div
            initial={{ opacity: 0, y: offset }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT }}
            className="mt-6 max-w-[38rem] text-[17px] leading-[1.65] text-fg-2 md:text-[18px]"
          >
            {lede}
          </motion.div>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </Container>
    </header>
  )
}
