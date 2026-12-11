import { Link } from 'react-router'
import Section from '@/components/ui/Section'
import GsapReveal from '@/components/ui/GsapReveal'
import { MODULES, lessonUrl, type Module } from '@/lib/course'
import { moduleProgress } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'

const BLURB: Record<Module['id'], string> = {
  foundations: 'What AI is, how a model learns from examples, and why a chatbot can sound sure and be wrong.',
  toolkit: 'Which tool fits which job, how to write a prompt that works, and how to check the answer.',
  ethics: 'Honest schoolwork, bias, privacy, deepfakes and the cost of all that computing.',
}

// The packing list: each module is a ruled row on the cobalt field. Every row is a link with a 44px tap target.
export default function Modules() {
  const state = useProgress()

  return (
    <Section id="modules" aria-labelledby="home-modules-title" className="bg-cobalt text-cobalt-ink">
      <GsapReveal className="max-w-[46rem]">
        <h2
          id="home-modules-title"
          className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.045em]"
        >
          What&apos;s inside
        </h2>
        <p className="mt-5 max-w-[56ch] text-[17px] leading-[1.55] tracking-[-0.01em] text-white/90 md:text-[19px]">
          Three modules and nine lessons. Start anywhere, but they build on each other, so most people go one, two,
          three.
        </p>
      </GsapReveal>

      <ul className="mt-14 border-b border-white/25">
        {MODULES.map((mod) => {
          const progress = moduleProgress(mod.id, state)
          const minutes = mod.lessons.reduce((sum, lesson) => sum + lesson.mins, 0)
          return (
            <li key={mod.id} className="border-t border-white/25">
              <Link
                to={`/learn#${mod.id}`}
                className="group grid min-h-[44px] grid-cols-1 gap-3 py-7 transition-colors duration-200 ease-out outline-none hover-fine:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lemon md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] md:items-center md:gap-10 md:py-8"
              >
                <span className="text-[clamp(2rem,4vw,3.25rem)] leading-none font-medium tracking-[-0.04em]">
                  {mod.title}
                </span>
                <span className="text-[17px] leading-[1.5] tracking-[-0.01em] text-white/90">{BLURB[mod.id]}</span>
                <span className="font-mono text-[14px] tabular-nums text-white/85 md:text-right">
                  {mod.lessons.length} lessons, {minutes} min
                  {progress.done > 0 ? ` · ${progress.done} of ${progress.total} steps done` : ''}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="mt-6 font-mono text-[14px] text-white/85">
        <Link
          to={lessonUrl(MODULES[0].id, MODULES[0].lessons[0].id)}
          className="inline-flex min-h-[44px] items-center underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-lemon"
        >
          Or open the first lesson now
        </Link>
      </p>
    </Section>
  )
}
