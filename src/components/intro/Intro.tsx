import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import './intro.css'

const STORAGE_KEY = 'unboxed:intro:v1'
const FADE_AT = 1950 // ms: the overlay starts to lift and stops taking pointer input
const DONE_AT = 2500 // ms: the overlay is removed once the lift has finished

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

// The box mark from the header draws itself, the lid lifts, and the wordmark rises beside it.
// The page is already rendered underneath, so the overlay only reveals it.
// Shown once, on the first visit, and only when the first page is the home page.
export default function Intro() {
  const { pathname } = useLocation()
  const [autoplay] = useState(() => !(reducedMotion() || seenBefore() || pathname !== '/'))
  const [phase, setPhase] = useState<'play' | 'fade' | 'done'>(autoplay ? 'play' : 'done')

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

  // The timers are set once on mount. They must not depend on phase, or the fade would cancel the removal.
  useEffect(() => {
    if (!autoplay) return
    const fade = window.setTimeout(() => setPhase('fade'), FADE_AT)
    const done = window.setTimeout(() => setPhase('done'), DONE_AT)
    // Any click, tap or key skips the intro.
    const skip = () => setPhase('done')
    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', skip)
    return () => {
      window.clearTimeout(fade)
      window.clearTimeout(done)
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [autoplay])

  if (phase === 'done') return null

  return (
    <div data-intro aria-hidden="true" className={`intro${phase === 'fade' ? ' is-fading' : ''}`}>
      <div className="intro-lockup">
        <svg viewBox="0 0 32 32" className="intro-mark" focusable="false">
          <g>
            <rect className="intro-fill intro-fill-body" x="7" y="15" width="18" height="11.5" rx="1" />
            <rect className="intro-line" x="7" y="15" width="18" height="11.5" rx="1" />
          </g>
          <g className="intro-lid">
            <rect className="intro-fill intro-fill-lid" x="5.5" y="7.6" width="21" height="4.2" rx="1" />
            <rect className="intro-line" x="5.5" y="7.6" width="21" height="4.2" rx="1" />
          </g>
        </svg>
        <span className="intro-word">Unboxed</span>
      </div>
    </div>
  )
}
