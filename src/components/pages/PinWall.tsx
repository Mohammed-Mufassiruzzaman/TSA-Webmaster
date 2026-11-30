import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { PinBadge } from '@/lib/pins'
import { BADGES } from '@/lib/course'
import { EASE_OUT, MOTION_OK, PIN, gsap } from '@/lib/gsap'
import type { ProgressState } from '@/lib/store'
import { cn } from '@/lib/utils'

// All twelve pins. Earned ones glow; hovering lifts and tilts a pin on fine pointers.
export default function PinWall({ state }: { state: ProgressState }) {
  const earned = BADGES.filter((b) => state.badges[b.id]).length
  const grid = useRef<HTMLUListElement>(null)

  // The pins rise in a short wave once, when the grid first scrolls into view.
  useGSAP(
    () => {
      const el = grid.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(el.children, {
          opacity: 0,
          y: PIN.y,
          duration: PIN.duration,
          stagger: PIN.stagger,
          ease: EASE_OUT,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: grid },
  )

  return (
    <section aria-labelledby="pins-title" className="rounded-[16px] border border-line bg-surface/80 p-6 md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="pins-title" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
          Pins
        </h2>
        <p className="font-mono text-[13px] text-fg-2 tabular-nums">
          {earned} of {BADGES.length} earned
        </p>
      </div>
      <ul ref={grid} className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-6 md:gap-4">
        {BADGES.map((badge) => {
          const isEarned = Boolean(state.badges[badge.id])
          return (
            <li
              key={badge.id}
              className={cn(
                'flex min-w-0 flex-col items-center gap-3 rounded-[16px] border p-4 text-center transition-[transform,border-color,background-color] duration-200 ease-out hover-fine:-translate-y-1 hover-fine:rotate-[-2deg] md:p-5',
                isEarned ? 'border-line-2 bg-surface-2/70' : 'border-line bg-transparent',
              )}
            >
              <span
                className={cn(
                  'flex size-14 items-center justify-center',
                  isEarned && '[filter:drop-shadow(0_0_14px_color-mix(in_srgb,var(--color-accent)_55%,transparent))]',
                )}
              >
                <PinBadge id={badge.id} earned={isEarned} size={56} />
              </span>
              <span className="min-w-0">
                <span className={cn('block text-[13px] font-medium max-[359px]:[overflow-wrap:anywhere] sm:text-[14px]', isEarned ? 'text-fg' : 'text-fg-2')}>
                  {badge.name}
                </span>
                <span className="mt-1 block text-[13px] leading-snug max-[359px]:[overflow-wrap:anywhere] text-fg-3">{badge.how}</span>
              </span>
              <span className={cn('font-mono text-[11px] tracking-[0.06em] uppercase', isEarned ? 'text-good' : 'text-fg-3')}>
                {isEarned ? 'Earned' : 'Locked'}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
