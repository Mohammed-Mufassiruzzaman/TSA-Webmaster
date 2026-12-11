import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

// Same timing as the live page titles: one letter locks in every 34 ms, left to right.
// Letters still to come show a random glyph, brightest for the ones next in line.
const STEP = 34
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const LEAD = 6
const FLOOR = 0.16
const PEAK = 0.62

type Props = { text: string; className?: string }

// Cheap deterministic hash, so a glyph is a pure function of its cell and the tick.
const pick = (cell: number, tick: number) => GLYPHS[Math.abs(Math.imul(cell * 31 + tick, 2654435761)) % GLYPHS.length]

// The full title stays in the accessibility tree. Every cell keeps the width of its final letter,
// so the scramble never moves the lede below it.
export default function ScrambleText({ text, className }: Props) {
  const reduce = useReducedMotion()
  const chars = Array.from(text)
  const letters = chars.reduce((n, c) => (/\s/.test(c) ? n : n + 1), 0)
  const [state, setState] = useState({ revealed: 0, tick: 0 })
  const done = reduce || state.revealed >= letters

  useEffect(() => {
    if (done) return undefined
    const timer = window.setInterval(() => {
      setState((prev) => ({ revealed: Math.min(letters, prev.revealed + 1), tick: prev.tick + 1 }))
    }, STEP)
    return () => window.clearInterval(timer)
  }, [done, letters])

  let cell = -1
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((char, i) => {
          if (/\s/.test(char)) return <span key={i}>{char}</span>
          cell += 1
          const k = cell
          if (done || k < state.revealed) return <span key={i}>{char}</span>
          const rank = k - state.revealed
          const lift = Math.max(0, 1 - rank / LEAD)
          return (
            <span key={i} className="relative inline-block">
              <span className="invisible">{char}</span>
              <span className="absolute inset-0 text-center" style={{ opacity: FLOOR + (PEAK - FLOOR) * lift }}>
                {pick(k, state.tick)}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
