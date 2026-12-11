import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import type { Hue, Module } from '@/lib/course'
import { checkpointUrl, lessonUrl, lessonKey } from '@/lib/course'
import { moduleProgress, type ProgressState } from '@/lib/store'
import { cn } from '@/lib/utils'
import Container from '@/components/ui/Container'
import { CHECKPOINT_XP, LESSON_XP, STATUS_LABEL, stepState, type StepState } from './shared'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

// One short summary per lesson id, shown under the lesson title.
const SUMMARY: Record<string, string> = {
  'what-is-ai': 'A plain definition, four terms people mix up, and a sorting game.',
  'how-machines-learn': 'Data, labels and training. Teach a small model by labeling songs.',
  'language-models': 'Tokens, probability and hallucinations. Run a tiny language model.',
  'ai-tools': 'Six kinds of AI tools, and how to match one to the job.',
  prompting: 'Six ingredients of a strong prompt, with a lab to try them.',
  'study-smarter': 'Five study moves, four checks, and a hunt for made-up claims.',
  'academic-integrity': 'The traffic-light test, disclosure and a citation builder.',
  'bias-and-fairness': 'Three documented cases, and a lab where you close the gap.',
  'privacy-and-truth': 'What to keep out of a prompt, deepfakes and energy use.',
}

// Each module is a full-width colour field. Cobalt takes white text, lemon and mint take ink.
// Lemon and mint are only ever fills, never text on paper, so their contrast is always ink on colour.
const FIELD: Record<
  Hue,
  {
    field: string
    muted: string
    rule: string
    track: string
    bar: string
    hover: string
    pill: string
    dot: Record<StepState, string>
  }
> = {
  m1: {
    field: 'bg-cobalt text-cobalt-ink',
    muted: 'text-white/85',
    rule: 'bg-white/30',
    track: 'bg-white/25',
    bar: 'bg-lemon',
    hover: 'hover-fine:bg-white/10',
    pill: 'border-white/40 text-white',
    dot: {
      done: 'bg-white',
      started: 'bg-lemon',
      todo: 'border border-white/70 bg-transparent',
    },
  },
  m2: {
    field: 'bg-lemon text-lemon-ink',
    muted: 'text-ink',
    rule: 'bg-ink/25',
    track: 'bg-ink/15',
    bar: 'bg-ink',
    hover: 'hover-fine:bg-ink/[0.06]',
    pill: 'border-ink/35 text-ink',
    dot: {
      done: 'bg-ink',
      started: 'bg-cobalt',
      todo: 'border border-ink/60 bg-transparent',
    },
  },
  m3: {
    field: 'bg-mint text-mint-ink',
    muted: 'text-ink',
    rule: 'bg-ink/25',
    track: 'bg-ink/15',
    bar: 'bg-ink',
    hover: 'hover-fine:bg-ink/[0.06]',
    pill: 'border-ink/35 text-ink',
    dot: {
      done: 'bg-ink',
      started: 'bg-lemon',
      todo: 'border border-ink/60 bg-transparent',
    },
  },
}

interface Row {
  key: string
  url: string
  title: string
  summary: string
  meta: string
  state: StepState
}

// One module as a full-width colour field: a title, progress, and its lessons as ruled rows.
export default function ModuleSection({ module, state }: { module: Module; state: ProgressState }) {
  const reduce = useReducedMotion()
  const progress = moduleProgress(module.id, state)
  const fraction = progress.total ? progress.done / progress.total : 0
  const tone = FIELD[module.hue]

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
      className={cn('scroll-mt-20 py-16 md:py-24', tone.field)}
    >
      <Container>
        <p className="font-mono text-[14px] tabular-nums opacity-90">Module {module.n}</p>
        <h2
          id={`${module.id}-title`}
          className="mt-3 text-[clamp(3rem,8vw,6.5rem)] leading-[0.92] font-medium tracking-[-0.05em]"
        >
          {module.title}
        </h2>
        <p className={cn('mt-4 text-[18px]', tone.muted)}>{module.tagline}</p>

        <div className="mt-10 max-w-[46rem]">
          <div className="flex items-center justify-between font-mono text-[14px] tabular-nums">
            <span>
              {progress.done} of {progress.total} done
            </span>
            <span>{Math.round(fraction * 100)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${module.title} progress`}
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.done}
            className={cn('mt-3 h-2 w-full overflow-hidden', tone.track)}
          >
            <motion.div
              className={cn('h-full w-full origin-left', tone.bar)}
              initial={{ scaleX: reduce ? fraction : 0 }}
              whileInView={{ scaleX: fraction }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            />
          </div>
        </div>

        <ol className="mt-12 border-b border-current/30">
          {rows.map((row, index) => (
            <li key={row.key} className="relative">
              <motion.span
                aria-hidden="true"
                className={cn('absolute inset-x-0 top-0 h-px origin-left', tone.rule)}
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.9 }}
                transition={{ duration: 0.7, delay: index * 0.08, ease: EASE_OUT }}
              />
              <Link
                to={row.url}
                data-step={row.key}
                className={cn(
                  'group grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-2 py-6 transition-[transform,background-color] duration-200 ease-out hover-fine:translate-x-1 md:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] md:gap-x-8 md:py-7',
                  tone.hover,
                )}
              >
                <span aria-hidden="true" className={cn('size-3 rounded-full', tone.dot[row.state])} />
                <span className="min-w-0">
                  <span className="block text-[22px] leading-tight font-medium tracking-[-0.02em] md:text-[26px]">
                    {row.title}
                  </span>
                  <span className={cn('mt-1.5 block text-[16px] leading-snug', tone.muted)}>{row.summary}</span>
                </span>
                <span className={cn('col-start-2 font-mono text-[14px] tabular-nums md:col-start-auto', tone.muted)}>
                  {row.meta}
                </span>
                <span
                  className={cn(
                    'col-start-2 inline-flex w-fit items-center rounded-full border px-3 py-1 font-mono text-[13px] whitespace-nowrap md:col-start-auto',
                    tone.pill,
                  )}
                >
                  {STATUS_LABEL[row.state]}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="hidden size-5 transition-transform duration-200 ease-out hover-fine:translate-x-0.5 md:block"
                  strokeWidth={1.75}
                />
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
