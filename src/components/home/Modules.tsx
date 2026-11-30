import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight, Check } from 'lucide-react'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import Section from '@/components/ui/Section'
import { MODULES, lessonKey, lessonUrl, type Module } from '@/lib/course'
import { isDone } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import GsapReveal from '@/components/ui/GsapReveal'
import { ModuleGlyph } from './ModuleGlyph'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const BLURB: Record<Module['id'], string> = {
  foundations:
    'What AI is, how a model learns from examples, and why a chatbot can sound sure and be wrong.',
  toolkit:
    'Which tool fits which job, how to write a prompt that works, and how to check the answer.',
  ethics:
    'Honest schoolwork, bias, privacy, deepfakes and the cost of all that computing.',
}

// Spotlight at 25 percent alpha, in each module's own hue.
const SPOTLIGHT: Record<Module['hue'], string> = {
  m1: 'rgb(122 162 255 / 0.25)',
  m2: 'rgb(255 180 94 / 0.25)',
  m3: 'rgb(79 227 166 / 0.25)',
}

const TEXT: Record<Module['hue'], string> = {
  m1: 'text-m1',
  m2: 'text-m2',
  m3: 'text-m3',
}

export default function Modules() {
  const state = useProgress()

  return (
    <Section id="modules" className="lg:py-32">
      <GsapReveal className="max-w-[46rem]">
        <p className="font-mono text-[13px] tracking-[0.06em] text-fg-3 uppercase">The course</p>
        <h2 className="mt-4 text-[clamp(2.25rem,4.5vw,4rem)] leading-[1] font-semibold tracking-[-0.035em] text-fg">
          Three modules, one course.
        </h2>
        <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.65] text-fg-2 md:text-[18px]">
          Start anywhere. They build on each other, so most people go one, two, three.
        </p>
      </GsapReveal>

      <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {MODULES.map((mod, index) => (
          <motion.div
            key={mod.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: index * 0.08, ease: EASE_OUT }}
            className="h-full"
          >
            <SpotlightCard
              spotlightColor={SPOTLIGHT[mod.hue]}
              spotlightSize={420}
              className="flex h-full flex-col border border-line bg-surface p-7 transition-[translate,border-color] duration-250 ease-out hover-fine:-translate-y-1.5 hover-fine:border-line-2 lg:min-h-[560px] md:p-8"
            >
              <div className="flex h-[150px] items-center justify-center">
                <ModuleGlyph id={mod.id} className="w-[220px]" />
              </div>

              <p className={`mt-7 font-mono text-[13px] ${TEXT[mod.hue]}`}>{String(mod.n).padStart(2, '0')}</p>
              <div className="@container mt-2">
                <h3 className="text-[clamp(1.5rem,17cqi,2.75rem)] leading-[1] font-semibold tracking-[-0.035em] whitespace-nowrap text-fg">
                  {mod.title}
                </h3>
              </div>
              <p className="mt-3 text-[17px] text-fg">{mod.tagline}</p>
              <p className="mt-4 text-[16px] leading-[1.6] text-fg-2">{BLURB[mod.id]}</p>

              <ul className="mt-auto pt-8">
                {mod.lessons.map((lesson) => {
                  const done = isDone(lessonKey(mod.id, lesson.id), state)
                  return (
                    <li key={lesson.id} className="border-t border-line first:border-t-0">
                      <Link
                        to={lessonUrl(mod.id, lesson.id)}
                        className="group flex items-center justify-between gap-4 py-3 text-[15px] text-fg-2 transition-colors duration-200 ease-out hover-fine:text-fg"
                      >
                        <span>{lesson.title}</span>
                        {done ? (
                          <span className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] ${TEXT[mod.hue]}`}>
                            <Check aria-hidden="true" className="size-4" strokeWidth={1.75} />
                            Done
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  )
                })}
              </ul>

              <Link
                to={`/learn#${mod.id}`}
                className={`relative mt-4 inline-flex items-center gap-2 text-[15px] font-medium ${TEXT[mod.hue]} hover-fine:underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 after:content-['']`}
              >
                3 lessons and a checkpoint
                <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </Link>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
