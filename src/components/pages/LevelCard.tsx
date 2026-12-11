import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { EASE_OUT, MOTION_OK, gsap } from '@/lib/gsap'
import { levelFor } from '@/lib/store'
import { useCountUp } from './useCountUp'

// The level as a big numeral, the XP total, and a lemon bar that fills as the card scrolls into view.
export default function LevelCard({ xp }: { xp: number }) {
  const info = levelFor(xp)
  const shown = useCountUp(xp)
  const percent = Math.round(info.progress * 100)
  const fill = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = fill.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: info.progress,
            duration: 1.2,
            ease: EASE_OUT,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })
      return () => mm.revert()
    },
    { dependencies: [info.progress] },
  )

  return (
    <section
      aria-labelledby="level-title"
      className="rounded-panel border border-line bg-surface p-6 md:p-8 lg:col-span-5"
    >
      <p className="text-[15px] font-medium text-fg-2">Your level</p>
      <div className="mt-3 flex items-end gap-5">
        <p
          aria-hidden="true"
          className="text-[clamp(6rem,13vw,10rem)] leading-[0.8] font-semibold tracking-[-0.07em] text-fg tabular-nums"
        >
          {info.level}
        </p>
        <div className="min-w-0 pb-1">
          <h2 id="level-title" className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1] font-semibold tracking-[-0.03em] text-fg">
            <span className="sr-only">Level {info.level}, </span>
            {info.name}
          </h2>
          <p className="mt-3 font-mono text-[15px] text-fg-2 tabular-nums">
            <span className="text-fg">{shown.toLocaleString('en-US')}</span> XP
          </p>
        </div>
      </div>

      <div
        className="mt-8 h-4 overflow-hidden rounded-pill border border-ink bg-paper-2"
        role="img"
        aria-label={`${percent}% of the way to the next level`}
      >
        <span
          ref={fill}
          aria-hidden="true"
          className="block h-full origin-left rounded-pill bg-lemon"
          style={{ transform: `scaleX(${info.progress})` }}
        />
      </div>
      <p className="mt-3 text-[15px] text-fg-2">
        {info.next
          ? `${info.toNext.toLocaleString('en-US')} XP to Level ${info.next.level}, ${info.next.name}`
          : 'You have reached the top level.'}
      </p>
    </section>
  )
}
