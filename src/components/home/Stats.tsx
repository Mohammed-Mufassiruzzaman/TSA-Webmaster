import CountUp from '@/components/reactbits/CountUp'
import Section from '@/components/ui/Section'

// Counts checked against the course: 9 lessons, 7 hands-on activity types, 12 pins, 29 sources.
const STATS = [
  { to: 9, label: 'lessons' },
  { to: 7, label: 'hands-on activities' },
  { to: 12, label: 'pins to earn' },
  { to: 29, label: 'sources behind the facts' },
] as const

export default function Stats() {
  return (
    <Section band className="border-y border-line lg:py-32">
      <dl className="grid grid-cols-2 gap-y-14 md:grid-cols-4">
        {STATS.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex flex-col gap-4 px-2 md:px-8 ${index % 2 === 1 ? 'border-l border-line' : ''} ${index > 0 ? 'md:border-l md:border-line' : ''}`}
          >
            <dt className="order-2 font-mono text-[13px] tracking-[0.04em] text-fg-3 uppercase">{stat.label}</dt>
            <dd className="order-1 m-0 text-[clamp(4rem,9vw,6rem)] leading-[0.9] font-semibold tracking-[-0.05em] text-fg tabular-nums">
              <CountUp to={stat.to} duration={1.6} trigger="view" />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
