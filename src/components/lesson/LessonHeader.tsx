import type { CSSProperties } from 'react'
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

const GRID =
  'linear-gradient(to right, rgb(255 255 255 / 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.04) 1px, transparent 1px)'

// Top band of a lesson or checkpoint: breadcrumbs, the title reveal, meta and the module numeral.
export default function LessonHeader({ mod, title, isCheckpoint, lessonIndex, lessonCount, mins }: Props) {
  const reduce = useReducedMotion()
  const hue = HUE[mod.hue]
  const words = title.split(' ')
  const lessonXp = XP.activity + XP.question * 3 + XP.lesson
  const checkpointXp = XP.checkpointQuestion * 6 + XP.checkpointPass
  const numeral = isCheckpoint ? 'CP' : String(lessonIndex + 1).padStart(2, '0')

  const bandStyle: CSSProperties = {
    backgroundImage: `radial-gradient(ellipse 60% 90% at 0% 0%, color-mix(in srgb, ${hue} 18%, transparent), transparent 70%)`,
  }
  const gridStyle: CSSProperties = {
    backgroundImage: GRID,
    backgroundSize: '40px 40px',
    maskImage: 'linear-gradient(to bottom, #000 0%, transparent 80%)',
    WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, transparent 80%)',
  }

  return (
    <header className="relative overflow-hidden border-b border-line" style={bandStyle}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridStyle} />
      <Container className="relative py-16 md:py-24 lg:py-28">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[13px] text-fg-3">
            <li>
              <Link to="/learn" className="transition-colors duration-200 hover-fine:text-fg">
                Lessons
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/learn#${mod.id}`} className="transition-colors duration-200 hover-fine:text-fg">
                Module {mod.n}: {mod.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" style={{ color: hue }}>
              {isCheckpoint ? 'Checkpoint' : `Lesson ${lessonIndex + 1} of ${lessonCount}`}
            </li>
          </ol>
        </nav>

        <h1 className="mt-6 max-w-[18ch] text-[clamp(2.4rem,1.4rem+4.2vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fg">
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              <motion.span
                className="inline-block"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: '0.4em', filter: 'blur(6px)' }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: reduce ? 0.2 : 0.6, ease: EASE_OUT, delay: (reduce ? 0 : 0.1) + i * 0.05 }}
              >
                {word}
              </motion.span>
              {i < words.length - 1 ? ' ' : null}
            </span>
          ))}
        </h1>

        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[13px] text-fg-2 tabular-nums">
          <span className="inline-flex items-center gap-2">
            <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
            {isCheckpoint ? '6 questions' : `${mins} minutes`}
          </span>
          <span className="inline-flex items-center gap-2">
            <Star size={16} strokeWidth={1.75} aria-hidden="true" />
            Up to {isCheckpoint ? checkpointXp : lessonXp} XP
          </span>
        </p>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[max(16px,4vw)] top-1/2 hidden -translate-y-1/2 select-none font-semibold leading-none tracking-[-0.06em] lg:block"
          style={{ fontSize: '12rem', color: 'transparent', WebkitTextStroke: `1.5px ${hue}` }}
        >
          {numeral}
        </div>
      </Container>
    </header>
  )
}
