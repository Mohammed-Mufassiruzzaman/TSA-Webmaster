import { Fragment } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

// Each word comes up out of a blur and settles, one word after the other. Timings match the
// blur effect the live headings used: a linear fade over two steps, and a spring for the rise.
const STAGGER = 0.08
const RISE = 50
const BLUR = 10

type Props = {
  text: string
  // Seconds before the first word starts. Lets a group of lines start one after another.
  delay?: number
  // Length of one step in seconds. The full move takes two steps.
  stepDuration?: number
  // While false the words wait at their starting state. They start when it turns true.
  play?: boolean
  className?: string
}

// The full text stays in the accessibility tree from the first frame. The animated words are hidden from it.
export default function BlurWords({ text, delay = 0, stepDuration = 0.7, play = true, className }: Props) {
  const reduce = useReducedMotion()
  const words = text.split(' ')
  const total = stepDuration * 2

  return (
    <span className={cn('inline', className)}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => {
        const start = delay + i * STAGGER
        return (
          <Fragment key={`${word}-${i}`}>
            {i > 0 ? ' ' : null}
            {reduce ? (
              <span aria-hidden="true" className="inline-block">
                {word}
              </span>
            ) : (
              <motion.span
                aria-hidden="true"
                className="inline-block will-change-[transform,filter,opacity]"
                initial={{ filter: `blur(${BLUR}px)`, opacity: 0, y: RISE }}
                animate={
                  play
                    ? {
                        filter: [`blur(${BLUR}px)`, `blur(${BLUR / 2}px)`, 'blur(0px)'],
                        opacity: [0, 0.5, 1],
                        y: [RISE, -RISE / 10, 0],
                      }
                    : { filter: `blur(${BLUR}px)`, opacity: 0, y: RISE }
                }
                transition={{
                  filter: { duration: total, delay: start, ease: 'linear' },
                  opacity: { duration: total, delay: start, ease: 'linear' },
                  y: { type: 'spring', visualDuration: total * 0.5, bounce: 0.35, delay: start },
                }}
              >
                {word}
              </motion.span>
            )}
          </Fragment>
        )
      })}
    </span>
  )
}
