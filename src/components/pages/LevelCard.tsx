import { Gauge } from '@/components/watermelon/gauge'
import { levelFor } from '@/lib/store'
import { useCountUp } from './useCountUp'

// Level, XP that counts up, and a ring showing progress to the next level.
export default function LevelCard({ xp }: { xp: number }) {
  const info = levelFor(xp)
  const shown = useCountUp(xp)
  const percent = Math.round(info.progress * 100)

  return (
    <section
      aria-labelledby="level-title"
      className="relative overflow-hidden rounded-[16px] border border-line p-6 md:p-8 lg:col-span-5 bg-[linear-gradient(150deg,color-mix(in_srgb,var(--color-accent)_22%,transparent)_0%,var(--color-surface)_72%)]"
    >
      <p className="font-mono text-[13px] tracking-[0.06em] text-accent-2 uppercase">Your level</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="font-mono text-[15px] text-fg-2">Level {info.level}</p>
          <h2 id="level-title" className="mt-1 text-[clamp(2rem,3.4vw,3rem)] leading-[1] font-semibold tracking-[-0.04em] text-fg">
            {info.name}
          </h2>
          <p className="mt-6 font-mono text-fg tabular-nums">
            <span className="text-[clamp(2.5rem,5vw,4rem)] leading-none font-semibold tracking-[-0.04em]">
              {shown.toLocaleString('en-US')}
            </span>{' '}
            <span className="text-[15px] text-fg-2">XP</span>
          </p>
        </div>
        <div className="relative shrink-0">
          <Gauge
            value={percent}
            size={124}
            strokeWidth={9}
            primary="#6b8cff"
            secondary="#ffffff1f"
            showValue={false}
            transition={{ length: 1000, step: 200, delay: 0 }}
            aria-hidden="true"
          />
          <p className="absolute inset-0 flex flex-col items-center justify-center font-mono text-[15px] text-fg tabular-nums" aria-hidden="true">
            {percent}%
          </p>
        </div>
      </div>
      <p className="mt-6 text-[15px] text-fg-2">
        {info.next
          ? `${info.toNext.toLocaleString('en-US')} XP to Level ${info.next.level}, ${info.next.name}`
          : 'You have reached the top level.'}
      </p>
    </section>
  )
}
