import { motion, useReducedMotion } from 'motion/react'
import CountUp from '@/components/reactbits/CountUp'
import Section from '@/components/ui/Section'

// Counts checked against the course: 9 lessons, 7 hands-on activity types, 12 pins, 52 sources in the references list.
const STATS = [
  { to: 9, label: 'lessons' },
  { to: 7, label: 'hands-on activities' },
  { to: 12, label: 'pins to earn' },
  { to: 52, label: 'sources behind the facts' },
] as const

// Each figure sits on a hairline leader that draws across the row once it scrolls into view.
export default function Stats() {
  const reduce = useReducedMotion()

  return (
    <Section className="pt-0 lg:pt-0">
      <dl className="border-t border-line-2">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex items-baseline gap-4 border-b border-line-2 py-5 md:gap-8 md:py-7">
            <dt className="shrink-0 text-[17px] text-fg-2 md:text-[20px]">{stat.label}</dt>
            <motion.span
              aria-hidden="true"
              className="mb-[0.5em] h-px flex-1 origin-left bg-line-2"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
            />
            <dd className="m-0 shrink-0 text-[clamp(3.5rem,8vw,6.5rem)] leading-[0.9] font-medium tracking-[-0.05em] text-fg tabular-nums">
              <CountUp to={stat.to} duration={1.6} trigger="view" />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
