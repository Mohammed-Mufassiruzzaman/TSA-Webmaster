import { motion, useReducedMotion } from 'motion/react'
import Section from '@/components/ui/Section'
import GsapReveal from '@/components/ui/GsapReveal'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const STEPS = [
  {
    title: 'Read a short lesson',
    line: 'Nine lessons of 8 to 10 minutes each. Plain words, one idea at a time.',
  },
  {
    title: 'Try it',
    line: 'Each lesson has a hands-on activity, like sorting claims or picking the next word.',
  },
  {
    title: 'Check what you learned',
    line: 'A quick check after each lesson, and a six-question checkpoint for every module. Four right answers pass.',
  },
  {
    title: 'Earn the certificate',
    line: 'Finish all nine lessons and three checkpoints. Then print a certificate with your name on it.',
  },
] as const

// Each step sits one level higher than the one before it on wide screens, so the row reads as a staircase.
const STAIR = ['lg:mt-0', 'lg:mt-16', 'lg:mt-32', 'lg:mt-48'] as const

export default function Path() {
  const reduce = useReducedMotion()

  return (
    <Section className="lg:py-32">
      <GsapReveal className="max-w-[46rem]">
        <h2 className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.045em] text-fg">
          From first lesson to certificate
        </h2>
      </GsapReveal>

      <ol className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:items-end lg:gap-0">
        {STEPS.map((step, index) => {
          const first = index === 0
          return (
            <motion.li
              key={step.title}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, delay: index * 0.1, ease: EASE_OUT }}
              className={`${STAIR[index]} flex min-h-[280px] flex-col justify-between gap-10 p-6 md:p-8 ${
                first ? 'bg-lemon text-ink' : 'bg-cobalt text-cobalt-ink'
              }`}
            >
              <span className="text-[clamp(4rem,7vw,6rem)] leading-[0.85] font-medium tracking-[-0.05em] tabular-nums">
                {index + 1}
              </span>
              <div>
                <h3 className="text-[26px] leading-[1.1] font-medium tracking-[-0.03em]">{step.title}</h3>
                <p className="mt-3 text-[16px] leading-[1.55] tracking-[-0.01em] opacity-90">{step.line}</p>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </Section>
  )
}
