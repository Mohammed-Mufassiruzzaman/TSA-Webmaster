import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Check, Flag, X } from 'lucide-react'
import ActivityPanel from '@/components/ui/ActivityPanel'
import Button from '@/components/ui/Button'
import type { ClaimData } from '@/content/types'
import { completeActivity, earnBadge } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/components/quiz/shared'

export interface ClaimCheckProps {
  lessonKey: string
  title: string
  hint: string
  data: ClaimData
}

interface Grade {
  ok: boolean[]
  right: number
  perfect: boolean
}

// The learner flags the invented claims. Each claim gets a verdict note.
// A perfect run earns the Sharp Eye pin.
export function ClaimCheck({ lessonKey, title, hint, data }: ClaimCheckProps) {
  const reduce = useReducedMotion()
  const progress = useProgress()
  const [flags, setFlags] = useState<boolean[]>(() => data.claims.map(() => false))
  const [grade, setGrade] = useState<Grade | null>(null)
  const actionsRef = useRef<HTMLDivElement>(null)

  const done = Boolean(progress.activities[lessonKey]) || grade !== null

  useEffect(() => {
    if (grade) actionsRef.current?.querySelector<HTMLButtonElement>('[data-claim-again]')?.focus()
  }, [grade])

  const toggle = (i: number) => {
    if (grade) return
    setFlags((prev) => prev.map((v, j) => (j === i ? !v : v)))
  }

  const check = () => {
    const ok = data.claims.map((claim, i) => flags[i] === claim.fake)
    const right = ok.filter(Boolean).length
    const perfect = right === data.claims.length
    setGrade({ ok, right, perfect })
    completeActivity(lessonKey, 'Checked an AI answer for made-up claims')
    if (perfect) earnBadge('sharp-eye')
  }

  const again = () => {
    setFlags(data.claims.map(() => false))
    setGrade(null)
  }

  // Opening words of each verdict note, for a claim that was or was not flagged.
  const lead = (fake: boolean, flagged: boolean) =>
    fake
      ? flagged
        ? 'Made up, and you caught it. '
        : 'Made up, and it slipped past. '
      : flagged
        ? 'This one is true. '
        : 'True. '

  const status = grade
    ? grade.perfect
      ? `${grade.right} of ${data.claims.length}. Every invented claim caught, with no false alarms.`
      : `${grade.right} of ${data.claims.length} judged correctly. Read the notes, then try again for the pin.`
    : ''

  return (
    <ActivityPanel
      id={`activity-claim-check-${lessonKey}`}
      title={title}
      hint={hint}
      done={done}
      data-activity="claim-check"
      data-lesson={lessonKey}
    >
      <div className="grid gap-2.5" role="group" aria-label="Claims in the AI answer">
        {data.claims.map((claim, i) => {
          const flagged = flags[i]
          const ok = grade ? grade.ok[i] : null
          const Icon = ok === null ? Flag : ok ? Check : X
          return (
            <button
              key={i}
              type="button"
              data-claim=""
              aria-pressed={flagged}
              disabled={grade !== null}
              onClick={() => toggle(i)}
              className={cn(
                'flex w-full items-start gap-3.5 rounded-control border px-4 py-3.5 text-left text-[16px] leading-snug text-fg-2 transition-[border-color,background-color] duration-200 ease-out',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                ok === null && flagged && 'border-accent bg-accent/10 text-fg',
                ok === null && !flagged && 'border-line-2 bg-white hover-fine:border-fg-3 hover-fine:text-fg',
                ok === null && 'motion-safe:active:scale-[0.99]',
                ok === true && 'border-good bg-good-bg text-fg',
                ok === false && 'border-bad bg-bad-bg text-fg',
                grade && 'cursor-default',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 grid size-7 shrink-0 place-items-center rounded-control border',
                  ok === null && flagged && 'border-accent bg-accent text-accent-ink',
                  ok === null && !flagged && 'border-line-2 text-fg-2',
                  ok === true && 'border-good bg-good text-white',
                  ok === false && 'border-bad bg-bad text-white',
                )}
              >
                <Icon size={15} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                {claim.text}
                {grade && (
                  <motion.span
                    className="mt-2 block text-[15px] leading-relaxed text-fg-2"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT, delay: i * 0.05 }}
                  >
                    <b className="font-semibold text-fg">{lead(claim.fake, flagged)}</b>
                    {claim.why}
                  </motion.span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div ref={actionsRef} className="mt-6 flex flex-wrap items-center gap-4">
        {grade === null ? (
          <Button variant="accent" data-claim-submit onClick={check}>
            Check my flags
          </Button>
        ) : (
          <Button variant="ghost" data-claim-again="" onClick={again}>
            Try again
          </Button>
        )}
        <p role="status" className="text-[15px] leading-relaxed text-fg-2">
          {status}
        </p>
      </div>
    </ActivityPanel>
  )
}
