import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import type { Module } from '@/lib/course'
import { checkpointUrl, lessonUrl, lessonKey } from '@/lib/course'
import { moduleProgress, type ProgressState } from '@/lib/store'
import { cn } from '@/lib/utils'
import Pill, { type PillTone } from '@/components/ui/Pill'
import { ModuleGlyph } from '@/components/home/ModuleGlyph'
import { CHECKPOINT_XP, HUE_BAR, HUE_TEXT, LESSON_XP, STATUS_LABEL, stepState, type StepState } from './shared'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

// One lesson summary per id, from the first version of the site.
const SUMMARY: Record<string, string> = {
  'what-is-ai': 'A plain definition, four terms people mix up, and a sorting game.',
  'how-machines-learn': 'Data, labels and training. Teach a small model by labelling songs.',
  'language-models': 'Tokens, probability and hallucinations. Run a tiny language model.',
  'ai-tools': 'Six kinds of AI tools, and how to match one to the job.',
  prompting: 'Six ingredients of a strong prompt, with a lab to try them.',
  'study-smarter': 'Five study moves, four checks, and a hunt for made-up claims.',
  'academic-integrity': 'The traffic-light test, disclosure and a citation builder.',
  'bias-and-fairness': 'Three documented cases, and a lab where you close the gap.',
  'privacy-and-truth': 'What to keep out of a prompt, deepfakes and energy use.',
}

const STATE_TONE: Record<StepState, PillTone> = {
  done: 'good',
  started: 'accent',
  todo: 'default',
}

const STATE_DOT: Record<StepState, string> = {
  done: 'bg-good shadow-[0_0_12px_var(--color-good)]',
  started: 'bg-accent-2',
  todo: 'border border-line-2 bg-transparent',
}

interface Row {
  key: string
  url: string
  title: string
  summary: string
  meta: string
  state: StepState
}

export default function ModuleSection({ module, state }: { module: Module; state: ProgressState }) {
  const reduce = useReducedMotion()
  const progress = moduleProgress(module.id, state)
  const fraction = progress.total ? progress.done / progress.total : 0

  const rows: Row[] = [
    ...module.lessons.map((lesson) => {
      const key = lessonKey(module.id, lesson.id)
      return {
        key,
        url: lessonUrl(module.id, lesson.id),
        title: lesson.title,
        summary: SUMMARY[lesson.id] ?? '',
        meta: `${lesson.mins} min · ${LESSON_XP} XP`,
        state: stepState(key, state),
      }
    }),
    {
      key: `${module.id}/checkpoint`,
      url: checkpointUrl(module.id),
      title: `${module.title} checkpoint`,
      summary: 'Six questions on the whole module. Four correct to pass.',
      meta: `6 questions · ${CHECKPOINT_XP} XP`,
      state: stepState(`${module.id}/checkpoint`, state),
    },
  ]

  return (
    <section
      id={module.id}
      aria-labelledby={`${module.id}-title`}
      className="scroll-mt-24 overflow-hidden rounded-[16px] border border-line bg-surface/80"
    >
      <div className="relative border-b border-line p-6 md:p-10">
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -top-24 -right-24 size-[360px] rounded-full opacity-[0.22] blur-3xl',
            HUE_BAR[module.hue],
          )}
        />
        <div className="relative flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className={cn('font-mono text-[13px] tracking-[0.06em]', HUE_TEXT[module.hue])}>
              0{module.n}
            </p>
            <h2
              id={`${module.id}-title`}
              className="mt-2 text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-fg"
            >
              <span className="sr-only">Module {module.n}: </span>
              {module.title}
            </h2>
            <p className="mt-3 text-[17px] text-fg-2">{module.tagline}</p>
          </div>
          <ModuleGlyph id={module.id} className="hidden w-[220px] shrink-0 sm:block" />
        </div>

        <div className="relative mt-8">
          <div className="flex items-center justify-between font-mono text-[13px] text-fg-2 tabular-nums">
            <span>
              {progress.done} of {progress.total} done
            </span>
            <span className="text-fg-2">{Math.round(fraction * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${module.title} progress`}
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.done}
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
          >
            <motion.div
              className={cn('h-full w-full rounded-full origin-left', HUE_BAR[module.hue])}
              initial={{ scaleX: reduce ? fraction : 0 }}
              whileInView={{ scaleX: fraction }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            />
          </div>
        </div>
      </div>

      <ol>
        {rows.map((row, index) => (
          <motion.li
            key={row.key}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: index * 0.06, ease: EASE_OUT }}
            className="border-b border-line last:border-b-0"
          >
            <Link
              to={row.url}
              data-step={row.key}
              className="group grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-6 py-5 transition-[transform,background-color] duration-200 ease-out hover-fine:translate-x-1 hover-fine:bg-white/[0.03] md:grid-cols-[auto_1fr_auto_auto] md:gap-x-6 md:px-10"
            >
              <span aria-hidden="true" className={cn('size-2.5 rounded-full', STATE_DOT[row.state])} />
              <span className="min-w-0">
                <span className="block text-[17px] font-medium tracking-[-0.01em] text-fg">{row.title}</span>
                <span className="mt-1 block text-[15px] text-fg-2">{row.summary}</span>
              </span>
              <span className="col-start-2 font-mono text-[13px] text-fg-3 tabular-nums md:col-start-auto">
                {row.meta}
              </span>
              <span className="col-start-2 flex items-center gap-2 md:col-start-auto">
                <Pill tone={STATE_TONE[row.state]}>{STATUS_LABEL[row.state]}</Pill>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 text-fg-3 transition-transform duration-200 ease-out hover-fine:translate-x-0.5 hover-fine:text-fg"
                  strokeWidth={1.75}
                />
              </span>
            </Link>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
