import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import ActivityPanel from '@/components/ui/ActivityPanel'
import Button, { buttonClass } from '@/components/ui/Button'
import type { Q } from '@/content/types'
import { CHECKPOINT_PASS, XP } from '@/lib/course'
import { getState, recordCheckpoint } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { EASE_OUT, Explain, LETTERS, nextStepAfter, QuizOption, type OptionTone } from './shared'

export interface CheckpointProps {
  moduleId: string
  questions: Q[]
}

interface Result {
  score: number
  total: number
  passed: boolean
  perfect: boolean
}

// Ported from quiz.js in the first, hand-coded version of this site (checkpointQuiz). Six questions are graded together.
// Four or more right passes. A perfect run earns the Perfect Score pin (store).
export function Checkpoint({ moduleId, questions }: CheckpointProps) {
  const reduce = useReducedMotion()
  const progress = useProgress()
  const earlier = progress.checkpoints[moduleId]
  const done = Boolean(earlier?.passed)
  const total = questions.length
  const next = nextStepAfter(`${moduleId}/checkpoint`)
  const nextUrl = next ? next.url : '/progress'
  const nextLabel = next ? 'Start the next module' : 'See your progress'

  const [picks, setPicks] = useState<(string | null)[]>(() => questions.map(() => null))
  const [result, setResult] = useState<Result | null>(null)
  const [status, setStatus] = useState<string>(() => {
    const saved = getState().checkpoints[moduleId]
    return saved?.passed
      ? `Passed earlier with a best score of ${saved.best} / ${saved.total}. You can retake it any time.`
      : ''
  })
  const [shown, setShown] = useState(0)
  const resultRef = useRef<HTMLDivElement>(null)
  const fieldRefs = useRef<(HTMLFieldSetElement | null)[]>([])

  const locked = result !== null

  // Count the score up from 0 (Motion animate on a number).
  useEffect(() => {
    if (!result) return
    if (reduce) {
      setShown(result.score)
      return
    }
    setShown(0)
    const controls = animate(0, result.score, {
      duration: 0.6,
      ease: EASE_OUT,
      onUpdate: (v) => setShown(Math.round(v)),
    })
    return () => controls.stop()
  }, [result, reduce])

  // Move focus to the result, as the first version of the site did.
  useEffect(() => {
    if (!result) return
    resultRef.current?.focus({ preventScroll: true })
    resultRef.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [result, reduce])

  const pick = (i: number, letter: string) => {
    if (locked) return
    setPicks((prev) => prev.map((v, j) => (j === i ? letter : v)))
  }

  const grade = () => {
    const blanks = picks.flatMap((p, i) => (p === null ? [i] : []))
    if (blanks.length > 0) {
      setStatus(`Answer every question first. ${blanks.length} to go.`)
      fieldRefs.current[blanks[0]]?.querySelector('input')?.focus()
      return
    }
    const correct = questions.flatMap((q, i) => (picks[i] === LETTERS[q.answer] ? [i] : []))
    const outcome = recordCheckpoint(moduleId, correct, total)
    setResult({
      score: outcome.score,
      total: outcome.total,
      passed: outcome.passed,
      perfect: outcome.score === outcome.total,
    })
    setStatus('')
  }

  const retry = () => {
    setPicks(questions.map(() => null))
    setResult(null)
    setStatus('')
    setShown(0)
    fieldRefs.current[0]?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }

  const message = result
    ? result.perfect
      ? 'A perfect run. That earns the Perfect Score pin.'
      : result.passed
        ? 'Checkpoint passed. The explanations under each question show what to review.'
        : `You need ${CHECKPOINT_PASS} of ${result.total} to pass. Read the explanations, then try again.`
    : ''

  return (
    <ActivityPanel
      id={`quiz-checkpoint-${moduleId}`}
      title="Six questions"
      hint="Answer all six, then check them together. Four or more correct passes the checkpoint. A perfect run earns the Perfect Score pin."
      done={done}
      data-quiz="checkpoint"
      data-done={done ? 'true' : 'false'}
      data-module={moduleId}
    >
      <p className="font-mono text-[13px] tabular-nums text-fg-3">
        +{XP.checkpointQuestion} XP each, +{XP.checkpointPass} XP to pass
      </p>

      <div className="mt-6 grid gap-10">
        {questions.map((q, i) => {
          const picked = picks[i]
          const answer = LETTERS[q.answer]
          const right = picked === answer
          return (
            <fieldset
              key={i}
              data-q
              data-answer={answer}
              ref={(el) => {
                fieldRefs.current[i] = el
              }}
              className="m-0 min-w-0 border-0 p-0"
            >
              <legend className="float-left mb-5 w-full text-[18px] leading-snug font-medium tracking-[-0.01em] text-fg md:text-[19px]">
                <span className="mr-2 font-mono text-[13px] text-fg-3 tabular-nums">
                  {i + 1} / {total}
                </span>
                {q.text}
              </legend>
              <div className="clear-both grid gap-2.5">
                {q.options.map((option, k) => {
                  const letter = LETTERS[k]
                  const isAnswer = letter === answer
                  const isPicked = picked === letter
                  let tone: OptionTone = 'idle'
                  let mark: string | undefined
                  if (locked) {
                    if (isPicked && right) {
                      tone = 'right'
                      mark = 'Correct'
                    } else if (isPicked) {
                      tone = 'wrong'
                      mark = 'Your answer'
                    } else if (isAnswer) {
                      tone = 'right'
                      mark = 'Correct answer'
                    }
                  }
                  return (
                    <QuizOption
                      key={letter}
                      letter={letter}
                      name={`${moduleId}-cp-q${i}`}
                      checked={isPicked}
                      disabled={locked}
                      tone={tone}
                      mark={mark}
                      onPick={() => pick(i, letter)}
                    >
                      {option}
                    </QuizOption>
                  )
                })}
              </div>
              <AnimatePresence initial={false}>{locked && <Explain key="why">{q.why}</Explain>}</AnimatePresence>
            </fieldset>
          )
        })}
      </div>

      <div data-quiz-foot className="mt-8 border-t border-line pt-6">
        {!locked && (
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="accent" data-checkpoint-submit onClick={grade}>
              Check my answers
            </Button>
            <p role="status" className="text-[15px] text-fg-2">
              {status}
            </p>
          </div>
        )}

        {result && (
          <div
            ref={resultRef}
            tabIndex={-1}
            className="rounded-[16px] border border-line bg-surface-2 p-6 outline-none md:p-7"
          >
            <p
              data-checkpoint-score
              className="text-[clamp(3rem,7vw,5rem)] leading-none font-semibold tracking-[-0.04em] text-fg tabular-nums"
            >
              {shown} / {result.total}
            </p>
            <p role="status" className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-fg-2">
              {message}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {result.passed && (
                <Link to={nextUrl} data-next-link="" className={buttonClass('accent', 'md')}>
                  {nextLabel}
                </Link>
              )}
              <Button variant={result.passed ? 'ghost' : 'primary'} onClick={retry}>
                Try again
              </Button>
            </div>
          </div>
        )}
      </div>
    </ActivityPanel>
  )
}
