import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import ParticleButton from '@/components/kokonutui/particle-button'
import { nextStep, overall } from '@/lib/store'
import { useProgress } from '@/lib/useProgress'
import { cn } from '@/lib/utils'

// The main call to action on the home page. It always goes to the next unfinished step,
// and the label says what that means for this learner.
export default function StartButton({ className }: { className?: string }) {
  const state = useProgress()
  const navigate = useNavigate()
  const [fired, setFired] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const complete = overall(state).complete
  const step = nextStep(state)
  const target = complete ? '/progress' : (step?.url ?? '/learn')
  const label = complete ? 'See your progress' : state.xp > 0 ? 'Continue learning' : 'Start lesson one'

  const onClick = () => {
    if (fired) return
    setFired(true)
    // Let the burst play before the page changes.
    timer.current = window.setTimeout(() => navigate(target), 420)
  }

  return (
    <ParticleButton
      status={fired ? 'success' : 'idle'}
      onClick={onClick}
      successLabel={label}
      successIcon={false}
      particleColor="#6b8cff"
      particles
      className={cn('h-12 rounded-full px-6 text-[15px] font-medium', className)}
    >
      {label}
    </ParticleButton>
  )
}
