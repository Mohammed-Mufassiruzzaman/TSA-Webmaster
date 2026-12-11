import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { Clock, Star } from 'lucide-react'
import Container from '@/components/ui/Container'
import { XP, type Module } from '@/lib/course'
import { EASE_OUT, HUE } from './shared'

type Props = {
  mod: Module
  title: string
  isCheckpoint: boolean
  lessonIndex: number
  lessonCount: number
  mins?: number
}

// Top of a lesson or checkpoint: breadcrumbs, the title, and the time and XP line.
// The title words rise out of a blur one after the other. Reduced motion shows them at once.
export default function LessonHeader({ mod, title, isCheckpoint, lessonIndex, lessonCount, mins }: Props) {
  const reduce = useReducedMotion()
  const hue = HUE[mod.hue]
  const words = title.split(' ')
  const lessonXp = XP.activity + XP.question * 3 + XP.lesson
  const checkpointXp = XP.checkpointQuestion * 6 + XP.checkpointPass

  return (
    <header className="border-b border-line">
      <Container className="pt-12 pb-12 md:pt-16 md:pb-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[14px] text-fg-3">
            <li>
              <Link to="/learn" className="transition-colors duration-200 hover-fine:text-fg">
                Lessons
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/learn#${mod.id}`} className="inline-flex items-center gap-2 py-3 transition-colors md:py-1 duration-200 hover-fine:text-fg">
                <span aria-hidden="true" className="size-3 border border-ink" style={{ background: hue }} />
                Module {mod.n}: {mod.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-fg">
              {isCheckpoint ? 'Checkpoint' : `Lesson ${lessonIndex + 1} of ${lessonCount}`}
            </li>
          </ol>
        </nav>

        <h1 className="mt-6 max-w-[20ch] text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.94] font-medium tracking-[-0.05em] text-fg">
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              {reduce ? (
                <span className="inline-block">{word}</span>
              ) : (
                <motion.span
                  className="inline-block"
                  initial={{ opacity: 0, y: '0.4em', filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 + i * 0.05 }}
                >
                  {word}
                </motion.span>
              )}
              {i < words.length - 1 ? ' ' : null}
            </span>
          ))}
        </h1>

        <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[14px] text-fg-2 tabular-nums">
          <span className="inline-flex items-center gap-2">
            <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
            {isCheckpoint ? '6 questions' : `${mins} minutes`}
          </span>
          <span className="inline-flex items-center gap-2">
            <Star size={16} strokeWidth={1.75} aria-hidden="true" />
            Up to {isCheckpoint ? checkpointXp : lessonXp} XP
          </span>
        </p>
      </Container>
    </header>
  )
}
