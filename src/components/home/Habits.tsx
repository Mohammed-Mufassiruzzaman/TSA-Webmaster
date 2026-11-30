import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import Section from '@/components/ui/Section'
import GsapReveal from '@/components/ui/GsapReveal'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const HABITS = [
  {
    n: '01',
    title: 'Try it yourself first',
    line: 'Do the thinking, then bring in AI to quiz you, explain and give feedback.',
    link: 'Study with AI',
    to: '/learn/toolkit/study-smarter',
  },
  {
    n: '02',
    title: 'Check what it tells you',
    line: 'Chatbots predict words. Facts, quotes and numbers need a source you can open.',
    link: 'Why chatbots make things up',
    to: '/learn/foundations/language-models',
  },
  {
    n: '03',
    title: 'Say when you used it',
    line: 'Ask what is allowed, then disclose and cite the help you got.',
    link: 'Your work, your name',
    to: '/learn/ethics/academic-integrity',
  },
] as const

export default function Habits() {
  return (
    <Section className="lg:py-32">
      <GsapReveal>
        <p className="font-mono text-[13px] tracking-[0.06em] text-fg-3 uppercase">Good habits</p>
        <h2 className="mt-4 max-w-[20ch] text-[clamp(2.25rem,4.5vw,4rem)] leading-[1] font-semibold tracking-[-0.035em] text-fg">
          Use AI to learn more
        </h2>
      </GsapReveal>

      <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
        {HABITS.map((habit, index) => (
          <motion.article
            key={habit.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: index * 0.08, ease: EASE_OUT }}
            className="flex h-full flex-col rounded-[16px] border border-line bg-surface p-7 transition-[translate,border-color] duration-250 ease-out hover-fine:-translate-y-1 hover-fine:border-line-2 md:p-8"
          >
            <span className="font-mono text-[13px] text-accent-2">{habit.n}</span>
            <h3 className="mt-6 text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.03em] text-fg">{habit.title}</h3>
            <p className="mt-4 text-[16px] leading-[1.6] text-fg-2">{habit.line}</p>
            <Link
              to={habit.to}
              className="group mt-auto inline-flex items-center gap-2 pt-8 text-[15px] font-medium text-fg hover-fine:text-accent-2"
            >
              {habit.link}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-[translate] duration-250 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
          </motion.article>
        ))}
      </div>
    </Section>
  )
}
