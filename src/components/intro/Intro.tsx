import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import './intro.css'
import { CONFETTI, RAY_ANGLES, playIntro } from './timeline'
import { INTRO_DONE_EVENT } from './gate'

const STORAGE_KEY = 'unboxed:intro:v1'

// Used only when storage cannot be read, so the intro still plays once per page load.
let playedThisLoad = false

function reducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function seenBefore() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'seen'
  } catch {
    return playedThisLoad
  }
}

// A kraft box shakes, pops open, and the home page opens out of it, screen wide.
// The page is already rendered underneath. The overlay is paper with a hole that grows from the box opening.
// Shown once, on the first visit, and only when the first page is the home page.
export default function Intro() {
  const { pathname } = useLocation()
  const [autoplay] = useState(() => !(reducedMotion() || seenBefore() || pathname !== '/'))
  const [phase, setPhase] = useState<'play' | 'done'>(autoplay ? 'play' : 'done')
  const rootRef = useRef<HTMLDivElement>(null)

  // Record the visit whatever page it starts on, so later visits never show it.
  useEffect(() => {
    if (reducedMotion()) return
    try {
      if (window.localStorage.getItem(STORAGE_KEY) !== 'seen') window.localStorage.setItem(STORAGE_KEY, 'seen')
    } catch {
      /* storage blocked: the intro falls back to once per page load */
    }
    playedThisLoad = true
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!autoplay || !root) return
    const finish = () => {
      setPhase('done')
      window.dispatchEvent(new Event(INTRO_DONE_EVENT))
    }
    const playback = playIntro(root, finish)
    // A click, tap or key press skips the intro and shows the page.
    window.addEventListener('pointerdown', finish)
    window.addEventListener('keydown', finish)
    return () => {
      window.removeEventListener('pointerdown', finish)
      window.removeEventListener('keydown', finish)
      playback.cancel()
    }
  }, [autoplay])

  if (phase === 'done') return null

  return (
    <div ref={rootRef} data-intro aria-hidden="true" className="intro">
      <div className="intro-paper" data-intro-part="paper" />
      <div className="intro-piece" data-intro-part="piece">
        <div className="intro-shadow" data-intro-part="shadow" />
        <svg className="intro-box" viewBox="3 0 200 200" focusable="false" data-intro-part="box">
          {/* Inside of the box: dark, seen once the lid is off */}
          <polygon className="intro-inside" points="40,80 66,65 166,65 140,80" />
          <polygon className="intro-line" points="40,80 66,65 166,65 140,80" />
          {/* Body: front face and side face */}
          <rect className="intro-kraft" x="40" y="80" width="100" height="80" />
          <polygon className="intro-side" points="140,80 166,65 166,145 140,160" />
          <rect className="intro-line" x="40" y="80" width="100" height="80" />
          <polyline className="intro-line" points="140,80 166,65 166,145 140,160" />
          {/* Packing label on the front */}
          <rect className="intro-label" x="60" y="104" width="34" height="22" />
          <path className="intro-line-thin" d="M66 111H88M66 119H80" />
          {/* Lid: top, side and front. It hinges up from the back edge. */}
          <g className="intro-lid" data-intro-part="lid">
            <polygon className="intro-lid-top" points="34,56 60,41 172,41 146,56" />
            <polygon className="intro-lid-side" points="146,56 172,41 172,65 146,80" />
            <rect className="intro-cobalt" x="34" y="56" width="112" height="24" />
            <rect className="intro-tape" x="95" y="56" width="16" height="24" />
            <polygon className="intro-line" points="34,56 60,41 172,41 146,56" />
            <polygon className="intro-line" points="146,56 172,41 172,65 146,80" />
            <rect className="intro-line" x="34" y="56" width="112" height="24" />
          </g>
        </svg>
      </div>
      {RAY_ANGLES.map((angle) => (
        <span key={angle} className="intro-ray" data-angle={angle} />
      ))}
      {CONFETTI.map((color, i) => (
        <span key={i} className={`intro-dot intro-dot-${color}`} data-dot />
      ))}
      <div className="intro-dark" data-intro-part="dark" />
    </div>
  )
}
