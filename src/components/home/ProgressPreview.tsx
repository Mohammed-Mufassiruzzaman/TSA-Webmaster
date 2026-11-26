import { useEffect, useRef } from 'react'
import { animate, stagger } from 'animejs'
import { useReducedMotion } from 'motion/react'
import AppleActivityCard, { type ActivityData } from '@/components/kokonutui/apple-activity-card'
import CountUp from '@/components/reactbits/CountUp'
import GlareHover from '@/components/reactbits/GlareHover'
import Button from '@/components/ui/Button'
import Section from '@/components/ui/Section'
import { BADGES, MODULES, type Hue } from '@/lib/course'
import { levelFor, moduleProgress } from '@/lib/store'
import { PinBadge } from '@/lib/pins'
import { useProgress } from '@/lib/useProgress'

// Module hues for the rings. The lighter end gives each ring its gradient.
const RING: Record<Hue, { color: string; colorEnd: string }> = {
  m1: { color: '#7aa2ff', colorEnd: '#a9bcff' },
  m2: { color: '#ffb45e', colorEnd: '#ffd29a' },
  m3: { color: '#4fe3a6', colorEnd: '#9af0cc' },
}

const RING_SIZE = [200, 160, 120]

export default function ProgressPreview() {
  const state = useProgress()
  const reduce = useReducedMotion()
  const pinRefs = useRef<(HTMLSpanElement | null)[]>([])

  // The XP count starts from the value the learner had before this render.
  const previousXp = useRef(0)
  const fromXp = previousXp.current
  useEffect(() => {
    previousXp.current = state.xp
  })

  const level = levelFor(state.xp)
  const rings: ActivityData[] = MODULES.map((mod, index) => {
    const progress = moduleProgress(mod.id, state)
    return {
      label: mod.title.toUpperCase(),
      ...RING[mod.hue],
      size: RING_SIZE[index] ?? 120,
      current: progress.done,
      target: progress.total,
      unit: 'steps',
    }
  })

  // Earned pins float gently, each one a little out of step with its neighbours.
  useEffect(() => {
    const nodes = pinRefs.current.filter((node): node is HTMLSpanElement => Boolean(node))
    if (reduce || nodes.length === 0) return
    const float = animate(nodes, {
      translateY: [-4, 4],
      duration: 2000,
      ease: 'inOutSine',
      loop: true,
      alternate: true,
      delay: stagger(300),
    })
    return () => {
      float.revert()
    }
  }, [reduce])

  const nextText = level.next ? `${level.toNext} XP to Level ${level.next.level}` : 'Top level reached'

  return (
    <Section>
      <div className="max-w-[46rem]">
        <p className="font-mono text-[13px] tracking-[0.06em] text-fg-3 uppercase">Your progress</p>
        <h2 className="mt-4 text-[clamp(2.25rem,4.5vw,4rem)] leading-[1] font-semibold tracking-[-0.035em] text-fg">
          Progress you can see
        </h2>
        <p className="mt-5 max-w-[62ch] text-[17px] leading-[1.65] text-fg-2 md:text-[18px]">
          Every activity and quiz pays out XP. XP raises your level, and twelve pins mark the moments worth
          remembering. It all saves in this browser, with no account.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-start">
        <div className="rounded-[16px] border border-line bg-surface p-6 md:p-8">
          <AppleActivityCard title="Module rings" titleAs="h3" activities={rings} className="max-w-none p-0" />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
            <div>
              <p className="font-mono text-[13px] text-fg-3">Level {level.level}</p>
              <p className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.02em] text-fg">{level.name}</p>
            </div>
            <div className="text-right">
              <p className="text-[28px] leading-none font-semibold text-fg tabular-nums">
                <CountUp from={fromXp} to={state.xp} duration={1.2} trigger="view" />
                <span className="ml-1.5 font-mono text-[15px] text-fg-3">XP</span>
              </p>
              <p className="mt-2 text-[14px] text-fg-3">{nextText}</p>
            </div>
          </div>
        </div>

        <div>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
            {BADGES.map((badge, index) => {
              const earned = Boolean(state.badges[badge.id])
              return (
                <GlareHover
                  key={badge.id}
                  width="100%"
                  height="100%"
                  borderRadius="16px"
                  background="#0f1117"
                  borderColor="rgb(255 255 255 / 0.08)"
                  glareColor="#a9bcff"
                  glareOpacity={0.3}
                  transitionDuration={600}
                  className="w-full"
                >
                  <div className="flex h-full flex-col items-center gap-3 p-3 text-center md:p-4">
                    <span
                      ref={(node) => {
                        pinRefs.current[index] = node
                      }}
                      className={`inline-flex ${earned ? '' : 'opacity-35 saturate-0'}`}
                    >
                      <PinBadge id={badge.id} earned={earned} size={52} />
                    </span>
                    <p className="text-[14px] leading-tight font-semibold break-words text-fg">{badge.name}</p>
                    <p className="text-[14px] leading-snug break-words text-fg-3">{badge.how}</p>
                  </div>
                </GlareHover>
              )
            })}
          </div>
          <Button variant="subtle" href="/progress" className="mt-8">
            Open your progress
          </Button>
        </div>
      </div>
    </Section>
  )
}
