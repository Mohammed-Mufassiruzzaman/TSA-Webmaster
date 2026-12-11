import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { PinBadge } from '@/lib/pins'
import { BADGES } from '@/lib/course'
import { EASE_OUT, MOTION_OK, PIN, gsap } from '@/lib/gsap'
import type { ProgressState } from '@/lib/store'
import { cn } from '@/lib/utils'

// All twelve pins, each on its own sticker, pinned to a kraft-tinted board.
// Earned stickers get a hard shadow; locked ones stay flat with a dashed pin.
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
    <section
      aria-labelledby="pins-title"
      className="rounded-panel border border-line bg-[color-mix(in_srgb,var(--color-kraft)_34%,var(--color-paper))] p-6 md:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="pins-title" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
          Pins
        </h2>
        <p className="font-mono text-[13px] text-fg tabular-nums">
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
                'flex min-w-0 flex-col items-center gap-3 rounded-panel border p-4 text-center transition-[transform,box-shadow] duration-200 ease-out hover-fine:-translate-y-1 hover-fine:rotate-[-2deg] md:p-5',
                isEarned
                  ? 'border-ink bg-surface shadow-[3px_3px_0_0_var(--color-ink)]'
                  : 'border-dashed border-line-2 bg-surface',
              )}
            >
              <span
                className={cn(
                  'flex size-14 items-center justify-center',
                )}
              >
                <PinBadge id={badge.id} earned={isEarned} size={56} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-fg max-[359px]:[overflow-wrap:anywhere] sm:text-[14px]">
                  {badge.name}
                </span>
                <span className="mt-1 block text-[13px] leading-snug max-[359px]:[overflow-wrap:anywhere] text-fg-3">{badge.how}</span>
              </span>
              <span className={cn('font-mono text-[12px]', isEarned ? 'text-good' : 'text-fg-3')}>
                {isEarned ? 'Earned' : 'Locked'}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
