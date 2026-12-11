import { motion } from 'motion/react'
import CountUp from '@/components/reactbits/CountUp'
import Button from '@/components/ui/Button'
import GsapReveal from '@/components/ui/GsapReveal'
import Section from '@/components/ui/Section'
import { BADGES } from '@/lib/course'
import { levelFor } from '@/lib/store'
import { PinBadge } from '@/lib/pins'
import { useProgress } from '@/lib/useProgress'

// The lemon field. The XP bar fills once it scrolls into view, and the pins sit on a kraft board as stickers.
export default function ProgressPreview() {
  const state = useProgress()
  const level = levelFor(state.xp)
  const nextText = level.next ? `${level.toNext} XP to Level ${level.next.level}` : 'Top level reached'

  return (
    <Section className="bg-lemon text-lemon-ink">
      <GsapReveal className="max-w-[46rem]">
        <h2 className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.045em]">
          Progress you can see
        </h2>
        <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.55] tracking-[-0.01em] md:text-[19px]">
          Every activity and quiz pays out XP. XP raises your level, and twelve pins mark milestones. Progress saves in
          this browser. No account is needed.
        </p>
      </GsapReveal>

      <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-start lg:gap-14">
        <div className="border-t border-ink pt-6">
          <p className="font-mono text-[14px]">Level {level.level}</p>
          <p className="mt-2 text-[clamp(2.5rem,4vw,3.5rem)] leading-[0.95] font-medium tracking-[-0.04em] break-words">{level.name}</p>

          <div className="mt-10 flex items-baseline justify-between gap-4">
            <p className="text-[clamp(2.25rem,4vw,3.25rem)] leading-none font-medium tracking-[-0.04em] tabular-nums">
              <CountUp to={state.xp} duration={1.2} trigger="view" />
              <span className="ml-2 font-mono text-[15px] tracking-normal">XP</span>
            </p>
            <p className="text-right text-[15px]">{nextText}</p>
          </div>
          <div className="mt-4 h-3 w-full bg-ink/15">
            <motion.div
              className="h-full origin-left bg-ink"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: level.progress }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div>
          <div className="rounded-[4px] bg-kraft p-4 md:p-6">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
              {BADGES.map((badge) => {
                const earned = Boolean(state.badges[badge.id])
                return (
                  <li key={badge.id} className="flex flex-col items-center gap-3 text-center">
                    <PinBadge id={badge.id} earned={earned} size={52} />
                    <p className="text-[14px] leading-tight font-semibold break-words text-ink">{badge.name}</p>
                    <p className="text-[13px] leading-snug break-words text-ink">{badge.how}</p>
                  </li>
                )
              })}
            </ul>
          </div>
          <Button variant="primary" href="/progress" className="mt-8">
            Open your progress
          </Button>
        </div>
      </div>
    </Section>
  )
}
