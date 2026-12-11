import { useEffect, useRef, useState } from 'react'
import { confetti } from '@/lib/celebrate'
import { useStoreEvent } from '@/lib/useProgress'
import type { LevelInfo } from '@/lib/store'
import './LevelUp.css'

const MOTION_MS = 1400
const STATIC_MS = 2000
const CONFETTI_MS = 350
const COUNT_FROM_MS = 150
const COUNT_TO_MS = 600

interface Play {
  id: number
  from: number
  level: number
  name: string
  reduced: boolean
}

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Shows a full-screen moment when the learner reaches a new level. The store sends a
// level event only when XP crosses a threshold during a grant, so a page load or a
// reload never triggers it. Several level-ups in one burst show only the highest.
export default function LevelUp() {
  const [play, setPlay] = useState<Play | null>(null)
  const [announce, setAnnounce] = useState('')
  const [shown, setShown] = useState(1)
  const pending = useRef<LevelInfo | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const serial = useRef(0)

  useStoreEvent('level', (info) => {
    if (!pending.current || info.level > pending.current.level) pending.current = info
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const top = pending.current
      pending.current = null
      if (!top) return
      serial.current += 1
      const reduced = prefersReduced()
      setAnnounce(`Level ${top.level} reached: ${top.name}`)
      setShown(reduced ? top.level : Math.max(1, top.level - 1))
      setPlay({ id: serial.current, from: Math.max(1, top.level - 1), level: top.level, name: top.name, reduced })
    }, 0)
  })

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Lifetime of the moment. The page underneath is never blocked: the overlay ignores the pointer.
  useEffect(() => {
    if (!play) return
    const end = window.setTimeout(() => setPlay(null), play.reduced ? STATIC_MS : MOTION_MS)
    return () => window.clearTimeout(end)
  }, [play])

  // Count the number up from the previous level, and throw the confetti.
  useEffect(() => {
    if (!play || play.reduced) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start - COUNT_FROM_MS) / (COUNT_TO_MS - COUNT_FROM_MS)))
      setShown(play.from + Math.round(t * (play.level - play.from)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const burst = window.setTimeout(() => {
      confetti(window.innerWidth / 2, window.innerHeight / 2)
    }, CONFETTI_MS)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(burst)
    }
  }, [play])

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
      {play && play.reduced && (
        <div className="level-up-toast" aria-hidden="true">
          Level {play.level} · {play.name}
        </div>
      )}
      {play && !play.reduced && (
        <div className="level-up" aria-hidden="true">
          <div className="level-up-field" />
          <div className="level-up-content">
            <p className="level-up-number">{shown}</p>
            <p className="level-up-name">
              Level {play.level} · {play.name}
            </p>
          </div>
        </div>
      )}
    </>
  )
}
