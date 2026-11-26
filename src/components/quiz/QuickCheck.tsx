import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Link } from 'react-router'
import ActivityPanel from '@/components/ui/ActivityPanel'
import { buttonClass } from '@/components/ui/Button'
import type { Q } from '@/content/types'
import { celebrate } from '@/lib/celebrate'
import { XP } from '@/lib/course'
import { answerQuestion, completeLesson, hasAward, isDone } from '@/lib/store'
import { Explain, LETTERS, nextStepAfter, QuizOption, type OptionTone } from './shared'

export interface QuickCheckProps {
  lessonKey: string
  questions: Q[]
}

interface Row {
  correct: boolean
  wrong: string[]
  lastWrong: string | null
  shake: number
}

// Ported from quiz.js in the first, hand-coded version of this site (lessonQuiz). Each question is right or wrong at once:
// a wrong pick is locked out, a right pick opens the explanation and saves XP
// once. Finishing all of them completes the lesson.
export function QuickCheck({ lessonKey, questions }: QuickCheckProps) {
  const [rows, setRows] = useState<Row[]>(() =>
    questions.map((_, i) => ({
      correct: hasAward(`q:${lessonKey}:${i}`),
      wrong: [],
      lastWrong: null,
      shake: 0,
    })),
  )
  const footRef = useRef<HTMLDivElement>(null)
  const celebrateNext = useRef(false)

  const allRight = questions.length > 0 && rows.every((r) => r.correct)
  const next = nextStepAfter(lessonKey)
  const nextUrl = next ? next.url : '/progress'
  const nextLabel = next ? (next.kind === 'checkpoint' ? 'Take the checkpoint' : 'Next lesson') : 'See your progress'

  // Opening a page where every answer is already right still completes the lesson once.
  useEffect(() => {
    if (allRight && !isDone(lessonKey)) {
      completeLesson(lessonKey)
      celebrateNext.current = true
    }
    // Runs once on mount. Later completions come from pick().
  }, [])

  // Burst from the footer once the lesson is finished in this visit.
  useEffect(() => {
    if (!celebrateNext.current || !allRight) return
    celebrateNext.current = false
    const box = footRef.current?.getBoundingClientRect()
    if (box) celebrate(box.left + 60, box.top)
  })

  const pick = (i: number, letter: string) => {
    const row = rows[i]
    if (!row || row.correct || row.wrong.includes(letter)) return
    if (letter === LETTERS[questions[i].answer]) {
      const updated = rows.map((r, j) => (j === i ? { ...r, correct: true } : r))
      setRows(updated)
      answerQuestion(lessonKey, i)
      if (updated.every((r) => r.correct)) {
        completeLesson(lessonKey)
        celebrateNext.current = true
      }
    } else {
      setRows(
        rows.map((r, j) =>
          j === i ? { ...r, wrong: [...r.wrong, letter], lastWrong: letter, shake: r.shake + 1 } : r,
        ),
      )
    }
  }

  return (
    <ActivityPanel
      id={`quiz-lesson-${lessonKey}`}
      title="Quick check"
      hint="A wrong answer costs nothing, so try again until each one is right."
      done={allRight}
      data-quiz="lesson"
      data-done={allRight ? 'true' : 'false'}
      data-lesson={lessonKey}
    >
      <p className="font-mono text-[13px] tabular-nums text-fg-3">
        +{XP.question} XP each, +{XP.lesson} XP to finish
      </p>

      <div className="mt-6 grid gap-10">
        {questions.map((q, i) => {
          const row = rows[i]
          const answer = LETTERS[q.answer]
          return (
            <fieldset key={i} data-q data-answer={answer} className="m-0 min-w-0 border-0 p-0">
              <legend className="float-left mb-5 w-full text-[18px] leading-snug font-medium tracking-[-0.01em] text-fg md:text-[19px]">
                <span className="mr-2 font-mono text-[13px] text-fg-3 tabular-nums">
                  {i + 1} / {questions.length}
                </span>
                {q.text}
              </legend>
              <div className="clear-both grid gap-2.5">
                {q.options.map((option, k) => {
                  const letter = LETTERS[k]
                  const isAnswer = letter === answer
                  const wrongPick = row.wrong.includes(letter)
                  const tone: OptionTone = row.correct && isAnswer ? 'right' : wrongPick ? 'wrong' : 'idle'
                  const mark = row.correct && isAnswer ? 'Correct' : wrongPick ? 'Not this one' : undefined
                  return (
                    <QuizOption
                      key={letter}
                      letter={letter}
                      name={`${lessonKey}-q${i}`}
                      checked={row.correct && isAnswer}
                      disabled={row.correct || wrongPick}
                      tone={tone}
                      mark={mark}
                      shakeId={row.lastWrong === letter ? row.shake : 0}
                      onPick={() => pick(i, letter)}
                    >
                      {option}
                    </QuizOption>
                  )
                })}
              </div>
              <AnimatePresence initial={false}>
                {row.correct && <Explain key="why">{q.why}</Explain>}
              </AnimatePresence>
              <p role="status" className="mt-3 min-h-6 text-[15px] text-bad">
                {row.wrong.length > 0 && !row.correct ? 'Not quite. Have another go.' : ''}
              </p>
            </fieldset>
          )
        })}
      </div>

      <div
        ref={footRef}
        data-quiz-foot
        className="mt-8 flex min-h-12 flex-wrap items-center gap-4 border-t border-line pt-6"
      >
        {allRight ? (
          <>
            <p className="flex items-center gap-2.5 text-[15px] font-medium text-good">
              <span className="size-2 rounded-full bg-good" aria-hidden="true" />
              Lesson complete
            </p>
            <Link to={nextUrl} className={buttonClass('accent', 'md')}>
              {nextLabel}
            </Link>
          </>
        ) : (
          <p className="text-[15px] text-fg-3">Answer every question correctly to finish this lesson.</p>
        )}
      </div>
    </ActivityPanel>
  )
}
