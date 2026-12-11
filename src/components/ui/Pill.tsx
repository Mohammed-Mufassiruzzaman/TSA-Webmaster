import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

export type PillTone = 'default' | 'accent' | 'good' | 'bad' | 'm1' | 'm2' | 'm3'

const TONE: Record<PillTone, string> = {
  default: 'border-line-2 text-fg-2',
  accent: 'border-accent/40 bg-accent/10 text-accent-2',
  good: 'border-good/30 bg-good-bg text-good',
  bad: 'border-bad/30 bg-bad-bg text-bad',
  // Lemon and mint are fills, so their labels are ink. Text on paper in those hues would fail contrast.
  m1: 'border-m1/30 text-m1',
  m2: 'border-lemon-deep bg-lemon text-lemon-ink',
  m3: 'border-mint bg-mint text-mint-ink',
}

// Small label pill. Mono by default because pills hold data such as "+30 XP".
export default function Pill({
  tone = 'default',
  className,
  ...props
}: ComponentPropsWithoutRef<'span'> & { tone?: PillTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[12px] tracking-[0.02em] tabular-nums whitespace-nowrap',
        TONE[tone],
        className,
      )}
      {...props}
    />
  )
}
